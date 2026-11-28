import { describe, expect, it } from 'vitest';
import { buildIndex } from '../src/server/invoices/invoiceIndex';
import { totalsByStatus } from '../src/server/invoices/totals';
import { makeInvoice, seedIndex, seedInvoices } from './fixtures';

describe('totalsByStatus', () => {
  it('suma conteo y monto por estado', () => {
    const index = buildIndex([
      makeInvoice({ id: 'A', status: 'paid', amount: 100 }),
      makeInvoice({ id: 'B', status: 'paid', amount: 250 }),
      makeInvoice({ id: 'C', status: 'overdue', amount: 40 }),
    ]);
    const totals = totalsByStatus(index, {});
    expect(totals.paid).toEqual({ count: 2, amount: 350 });
    expect(totals.overdue).toEqual({ count: 1, amount: 40 });
    expect(totals.pending).toEqual({ count: 0, amount: 0 });
  });

  it('la suma de conteos coincide con el total de facturas', () => {
    const totals = totalsByStatus(seedIndex, {});
    const count = Object.values(totals).reduce((sum, entry) => sum + entry.count, 0);
    expect(count).toBe(seedInvoices.length);
  });

  it('no limita por el estado elegido', () => {
    const all = totalsByStatus(seedIndex, {});
    const paidOnly = totalsByStatus(seedIndex, { status: 'paid' });
    expect(paidOnly).toEqual(all);
  });
});
