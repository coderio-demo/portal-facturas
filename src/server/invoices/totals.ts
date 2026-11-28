import { INVOICE_STATUSES, type InvoiceFilters, type StatusTotals } from '../../shared/types';
import type { InvoiceIndex } from './invoiceIndex';
import { matchesScope } from './query';

export function emptyTotals(): StatusTotals {
  const totals = {} as StatusTotals;
  for (const status of INVOICE_STATUSES) {
    totals[status] = { count: 0, amount: 0 };
  }
  return totals;
}

/** Totales por estado respetando texto y rango de fechas; el estado elegido no los limita. */
export function totalsByStatus(index: InvoiceIndex, filters: InvoiceFilters): StatusTotals {
  const totals = emptyTotals();
  for (const invoice of index.all) {
    if (!matchesScope(invoice, filters)) {
      continue;
    }
    const bucket = totals[invoice.status];
    bucket.count += 1;
    bucket.amount += invoice.amount;
  }
  return totals;
}
