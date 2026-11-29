import { describe, expect, it } from 'vitest';
import { buildIndex } from '../src/server/invoices/invoiceIndex';
import { filterInvoices, matchesText, queryInvoices } from '../src/server/invoices/query';
import { makeInvoice, seedIndex, seedInvoices } from './fixtures';

describe('queryInvoices', () => {
  it('devuelve la primera pagina ordenada de la mas reciente a la mas antigua', () => {
    const result = queryInvoices(seedIndex, { page: 1, pageSize: 10 });
    const dates = result.items.map((invoice) => invoice.issuedAt);
    expect(result.items).toHaveLength(10);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it('reparte todas las facturas sin filtros entre sus paginas', () => {
    const first = queryInvoices(seedIndex, { page: 1, pageSize: 50 });
    const ids = new Set<string>();
    for (let page = 1; page <= first.totalPages; page += 1) {
      queryInvoices(seedIndex, { page, pageSize: 50 }).items.forEach((invoice) => ids.add(invoice.id));
    }
    expect(first.total).toBe(seedInvoices.length);
    expect(first.totalPages).toBe(4);
    expect(ids.size).toBe(seedInvoices.length);
  });

  it('filtra por estado en la primera pagina', () => {
    const result = queryInvoices(seedIndex, { status: 'overdue', page: 1, pageSize: 10 });
    expect(result.items.length).toBeGreaterThan(0);
    expect(result.items.every((invoice) => invoice.status === 'overdue')).toBe(true);
  });

  it('filtra por cliente sin importar tildes ni mayusculas', () => {
    const result = queryInvoices(seedIndex, { q: 'AURORA', page: 1, pageSize: 50 });
    expect(result.items.length).toBeGreaterThan(0);
    expect(result.items.every((invoice) => invoice.customer === 'Aurora Logistica')).toBe(true);
  });

  it('respeta el limite inferior del rango de fechas', () => {
    const result = queryInvoices(seedIndex, { from: '2025-06-01', page: 1, pageSize: 50 });
    expect(result.items.every((invoice) => invoice.issuedAt >= '2025-06-01')).toBe(true);
  });

  it('un rango que termina mucho despues de las facturas las incluye todas', () => {
    const result = queryInvoices(seedIndex, { from: '2025-03-01', to: '2025-12-31', page: 1, pageSize: 50 });
    expect(result.total).toBe(seedInvoices.length);
  });

  it('devuelve una pagina vacia mas alla del final', () => {
    const result = queryInvoices(seedIndex, { page: 40, pageSize: 10 });
    expect(result.items).toEqual([]);
  });

  it('calcula al menos una pagina cuando no hay resultados', () => {
    const result = queryInvoices(seedIndex, { q: 'inexistente', page: 1, pageSize: 10 });
    expect(result.total).toBe(0);
    expect(result.totalPages).toBe(1);
  });

  it('filtra el conjunto completo antes de calcular el total y paginarlo', () => {
    const matching = Array.from({ length: 12 }, (_, index) => {
      const number = 12 - index;
      return makeInvoice({
        id: `F-${String(number).padStart(3, '0')}`,
        customer: 'Aurora',
        issuedAt: `2025-04-${String(30 - index).padStart(2, '0')}`,
        status: 'paid',
      });
    });
    const index = buildIndex([
      ...matching,
      makeInvoice({ id: 'F-OTHER-STATE', customer: 'Aurora', issuedAt: '2025-04-15', status: 'pending' }),
      makeInvoice({ id: 'F-OUTSIDE-RANGE', customer: 'Aurora', issuedAt: '2025-03-31', status: 'paid' }),
      makeInvoice({ id: 'F-OTHER-CUSTOMER', customer: 'Orion', issuedAt: '2025-04-15', status: 'paid' }),
    ]);
    const filters = { status: 'paid' as const, from: '2025-04-01', to: '2025-04-30', q: 'Aurora', pageSize: 10 };

    const first = queryInvoices(index, { ...filters, page: 1 });
    const second = queryInvoices(index, { ...filters, page: 2 });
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

  it('mantiene una pagina vacia para un filtro sin coincidencias', () => {
    const result = queryInvoices(seedIndex, { q: 'ClienteInexistente', page: 1, pageSize: 10 });

    expect(result.items).toEqual([]);
    expect(result.total).toBe(0);
    expect(result.totalPages).toBe(1);
  });
});

describe('matchesText y filterInvoices', () => {
  it('busca tambien por numero de factura', () => {
    const invoice = makeInvoice({ id: 'F-2025-0042' });
    expect(matchesText(invoice, '0042')).toBe(true);
    expect(matchesText(invoice, '0099')).toBe(false);
  });

  it('ordena por fecha de emision descendente', () => {
    const index = buildIndex([
      makeInvoice({ id: 'A', issuedAt: '2025-04-01' }),
      makeInvoice({ id: 'B', issuedAt: '2025-04-03' }),
      makeInvoice({ id: 'C', issuedAt: '2025-04-02' }),
    ]);
    expect(filterInvoices(index, {}).map((invoice) => invoice.id)).toEqual(['B', 'C', 'A']);
  });
});
