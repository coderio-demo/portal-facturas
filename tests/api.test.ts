import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/server/app';
import { makeInvoice, seedInvoices } from './fixtures';

let server: Server;
let base: string;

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

  it('expone los totales por estado', async () => {
    const body = await (await fetch(`${base}/api/invoices/totals`)).json();
    expect(Object.keys(body).sort()).toEqual(['cancelled', 'overdue', 'paid', 'pending']);
  });
});
