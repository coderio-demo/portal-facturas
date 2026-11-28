import type { Invoice, InvoiceFilters } from '../../shared/types';
import type { InvoiceIndex } from './invoiceIndex';
import { filterInvoices } from './query';

export const CSV_HEADER = ['numero', 'cliente', 'emision', 'vencimiento', 'monto', 'moneda', 'estado'];

export function escapeCell(value: string | number): string {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function invoiceRow(invoice: Invoice): string {
  return [
    invoice.id,
    invoice.customer,
    invoice.issuedAt,
    invoice.dueDate,
    invoice.amount.toFixed(2),
    invoice.currency,
    invoice.status,
  ]
    .map(escapeCell)
    .join(',');
}

export function exportCsv(index: InvoiceIndex, filters: InvoiceFilters): string {
  const rows = filterInvoices(index, filters).map(invoiceRow);
  return [CSV_HEADER.join(','), ...rows].join('\r\n') + '\r\n';
}
