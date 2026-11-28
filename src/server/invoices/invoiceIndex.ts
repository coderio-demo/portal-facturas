import type { Invoice, InvoiceStatus } from '../../shared/types';
import { parseDay } from './dates';

export interface InvoiceIndex {
  /** Facturas en el orden del archivo de origen. */
  all: Invoice[];
  /** Copia ordenada de mas reciente a mas antigua, lista para recorrer. */
  sorted: Invoice[];
  /** Facturas agrupadas por estado, en orden de vencimiento. */
  byStatus: Map<InvoiceStatus, Invoice[]>;
  byId: Map<string, Invoice>;
}

export function compareByIssueDate(a: Invoice, b: Invoice): number {
  return parseDay(b.issuedAt) - parseDay(a.issuedAt);
}

export function buildIndex(invoices: Invoice[]): InvoiceIndex {
  const byStatus = new Map<InvoiceStatus, Invoice[]>();
  const byId = new Map<string, Invoice>();
  const dueOrder = [...invoices].sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  for (const invoice of dueOrder) {
    const bucket = byStatus.get(invoice.status);
    if (bucket) {
      bucket.push(invoice);
    } else {
      byStatus.set(invoice.status, [invoice]);
    }
  }
  for (const invoice of invoices) {
    byId.set(invoice.id, invoice);
  }

  return {
    all: invoices,
    sorted: [...invoices].sort(compareByIssueDate),
    byStatus,
    byId,
  };
}
