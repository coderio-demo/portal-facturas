import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/server/app';
import type { Invoice } from '../src/shared/types';
import { makeInvoice, seedInvoices } from './fixtures';

let server: Server;
let base: string;

async function withInvoiceServer(invoices: Invoice[], run: (url: string) => Promise<void>): Promise<void> {
  const invoiceServer = createApp(invoices).listen(0);
  await new Promise<void>((resolve, reject) => {
    invoiceServer.once('listening', resolve);
    invoiceServer.once('error', reject);
  });

  try {
    const address = invoiceServer.address() as AddressInfo;
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      invoiceServer.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

beforeAll(async () => {
  server = createApp(seedInvoices).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => {
  server.close();
});

describe('API de facturas', () => {
  it('lista la primera pagina con metadatos', async () => {
    const body = await (await fetch(`${base}/api/invoices`)).json();
    expect(body.items).toHaveLength(10);
    expect(body.total).toBe(seedInvoices.length);
    expect(body.totalPages).toBe(18);
  });

  it('incluye por HTTP ambos dias del rango de emision', async () => {
    const invoices = [
      makeInvoice({ id: 'F-2025-0331', issuedAt: '2025-03-31' }),
      makeInvoice({ id: 'F-2025-0401', issuedAt: '2025-04-01' }),
      makeInvoice({ id: 'F-2025-0415', issuedAt: '2025-04-15' }),
      makeInvoice({ id: 'F-2025-0430', issuedAt: '2025-04-30' }),
      makeInvoice({ id: 'F-2025-0501', issuedAt: '2025-05-01' }),
    ];
    const rangeServer = createApp(invoices).listen(0);
    await new Promise<void>((resolve, reject) => {
      rangeServer.once('listening', resolve);
      rangeServer.once('error', reject);
    });

    try {
      const address = rangeServer.address() as AddressInfo;
      const response = await fetch(`http://127.0.0.1:${address.port}/api/invoices?from=2025-04-01&to=2025-04-30`);
      const body = (await response.json()) as { items: Array<{ id: string }> };

      expect(body.items.map(({ id }) => id)).toEqual(['F-2025-0430', 'F-2025-0415', 'F-2025-0401']);
    } finally {
      await new Promise<void>((resolve, reject) => {
        rangeServer.close((error) => (error ? reject(error) : resolve()));
      });
    }
  });

  it('pagina por HTTP el conjunto completo de facturas coincidentes', async () => {
    const matching = Array.from({ length: 12 }, (_, index) => {
      const number = 12 - index;
      return makeInvoice({
        id: `F-${String(number).padStart(3, '0')}`,
        customer: 'Aurora',
        issuedAt: `2025-04-${String(30 - index).padStart(2, '0')}`,
        status: 'paid',
      });
    });
    const invoices = [
      ...matching,
      makeInvoice({ id: 'F-OTHER-STATE', customer: 'Aurora', issuedAt: '2025-04-15', status: 'pending' }),
      makeInvoice({ id: 'F-OUTSIDE-RANGE', customer: 'Aurora', issuedAt: '2025-03-31', status: 'paid' }),
      makeInvoice({ id: 'F-OTHER-CUSTOMER', customer: 'Orion', issuedAt: '2025-04-15', status: 'paid' }),
    ];

    await withInvoiceServer(invoices, async (url) => {
      const filters = 'status=paid&from=2025-04-01&to=2025-04-30&q=Aurora&pageSize=10';
      const first = (await (await fetch(`${url}/api/invoices?${filters}&page=1`)).json()) as {
        items: Array<{ id: string }>;
        total: number;
        totalPages: number;
      };
      const second = (await (await fetch(`${url}/api/invoices?${filters}&page=2`)).json()) as {
        items: Array<{ id: string }>;
        total: number;
        totalPages: number;
      };
      const allIds = [...first.items, ...second.items].map((invoice) => invoice.id);

      expect(first.items.map((invoice) => invoice.id)).toEqual([
        'F-012', 'F-011', 'F-010', 'F-009', 'F-008', 'F-007', 'F-006', 'F-005', 'F-004', 'F-003',
      ]);
      expect(second.items.map((invoice) => invoice.id)).toEqual(['F-002', 'F-001']);
      expect(allIds).toHaveLength(12);
      expect(new Set(allIds).size).toBe(12);
      expect(allIds).toEqual(matching.map((invoice) => invoice.id));
      expect(allIds).not.toContain('F-OTHER-STATE');
      expect(allIds).not.toContain('F-OUTSIDE-RANGE');
      expect(allIds).not.toContain('F-OTHER-CUSTOMER');
      expect([first.total, second.total]).toEqual([12, 12]);
      expect([first.totalPages, second.totalPages]).toEqual([2, 2]);
    });
  });

  it('devuelve por HTTP una pagina vacia para una busqueda sin coincidencias', async () => {
    await withInvoiceServer([], async (url) => {
      const response = (await (await fetch(`${url}/api/invoices?q=ClienteInexistente`)).json()) as {
        items: Array<{ id: string }>;
        total: number;
        totalPages: number;
      };

      expect(response.items).toEqual([]);
      expect(response.total).toBe(0);
      expect(response.totalPages).toBe(1);
    });
  });

  it('devuelve el detalle de una factura', async () => {
    const response = await fetch(`${base}/api/invoices/F-2025-0001`);
    expect(response.status).toBe(200);
    expect((await response.json()).id).toBe('F-2025-0001');
  });

  it('responde 404 para una factura inexistente', async () => {
    expect((await fetch(`${base}/api/invoices/F-0`)).status).toBe(404);
  });

  it('exporta CSV con cabeceras de descarga', async () => {
    const response = await fetch(`${base}/api/invoices/export.csv`);
    expect(response.headers.get('content-type')).toContain('text/csv');
    expect(response.headers.get('content-disposition')).toContain('facturas.csv');
  });

  it('exporta por HTTP las mismas facturas filtradas y ordenadas que el listado', async () => {
    const invoices = [
      makeInvoice({ id: 'F-2025-0166', customer: 'Aurora', issuedAt: '2025-04-01', status: 'paid' }),
      makeInvoice({ id: 'F-2025-0013', customer: 'Aurora', issuedAt: '2025-04-30', status: 'paid' }),
      makeInvoice({ id: 'F-OTHER-STATE', customer: 'Aurora', issuedAt: '2025-04-15', status: 'pending' }),
      makeInvoice({ id: 'F-OUTSIDE-RANGE', customer: 'Aurora', issuedAt: '2025-05-01', status: 'paid' }),
    ];

    await withInvoiceServer(invoices, async (url) => {
      const filters = 'status=paid&from=2025-04-01&to=2025-04-30&q=Aurora';
      const list = (await (await fetch(`${url}/api/invoices?${filters}`)).json()) as {
        items: Array<{ id: string }>;
        total: number;
      };
      const response = await fetch(`${url}/api/invoices/export.csv?${filters}`);
      const csv = await response.text();
      const lines = csv.trim().split('\r\n');
      const rowIds = lines.slice(1).map((line) => line.split(',')[0]);

      expect(response.headers.get('content-type')).toBe('text/csv; charset=utf-8');
      expect(response.headers.get('content-disposition')).toBe('attachment; filename="facturas.csv"');
      expect(rowIds).toEqual(list.items.map((invoice) => invoice.id));
      expect(rowIds).toEqual(['F-2025-0013', 'F-2025-0166']);
      expect(lines.slice(1)).toHaveLength(list.total);
      expect(csv).not.toContain('F-OTHER-STATE');
      expect(csv).not.toContain('F-OUTSIDE-RANGE');
    });
  });

  it('exporta por HTTP todas las coincidencias aunque superen diez filas', async () => {
    const invoices = Array.from({ length: 12 }, (_, index) =>
      makeInvoice({
        id: `F-${String(12 - index).padStart(3, '0')}`,
        customer: 'Aurora',
        issuedAt: `2025-04-${String(30 - index).padStart(2, '0')}`,
        status: 'paid',
      }),
    );

    await withInvoiceServer(invoices, async (url) => {
      const response = await fetch(
        `${url}/api/invoices/export.csv?status=paid&from=2025-04-01&to=2025-04-30&q=Aurora`,
      );
      const lines = (await response.text()).trim().split('\r\n');

      expect(lines).toHaveLength(13);
      expect(lines.slice(1).map((line) => line.split(',')[0])).toEqual(invoices.map((invoice) => invoice.id));
    });
  });

  it('expone los totales por estado', async () => {
    const body = await (await fetch(`${base}/api/invoices/totals`)).json();
    expect(Object.keys(body).sort()).toEqual(['cancelled', 'overdue', 'paid', 'pending']);
  });
});
