import type { Invoice, InvoiceFilters, ListParams, ListResult } from '../../shared/types';
import { rangeBounds, withinRange } from './dates';
import { compareByIssueDate, type InvoiceIndex } from './invoiceIndex';

export const PAGE_SIZES = [10, 25, 50] as const;
export const DEFAULT_PAGE_SIZE = 10;

/** Desde este desplazamiento se recorre la lista maestra ya ordenada en vez de reordenar el grupo. */
const MASTER_SCAN_OFFSET = 10;

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

export function matchesText(invoice: Invoice, q?: string): boolean {
  if (!q) {
    return true;
  }
  const needle = normalize(q.trim());
  return normalize(invoice.customer).includes(needle) || normalize(invoice.id).includes(needle);
}

/** Facturas que cumplen texto y rango de fechas, sin mirar el estado. */
export function matchesScope(invoice: Invoice, filters: InvoiceFilters): boolean {
  const bounds = rangeBounds(filters.from, filters.to);
  return matchesText(invoice, filters.q) && withinRange(invoice.issuedAt, bounds);
}

function candidates(index: InvoiceIndex, filters: InvoiceFilters): Invoice[] {
  if (filters.status) {
    return index.byStatus.get(filters.status) ?? [];
  }
  return index.all;
}

export function filterInvoices(index: InvoiceIndex, filters: InvoiceFilters): Invoice[] {
  return candidates(index, filters)
    .filter((invoice) => matchesScope(invoice, filters))
    .sort(compareByIssueDate);
}

export function countMatching(index: InvoiceIndex, filters: InvoiceFilters): number {
  return candidates(index, filters).filter((invoice) => matchesText(invoice, filters.q)).length;
}

export function queryInvoices(index: InvoiceIndex, params: ListParams): ListResult {
  const { page, pageSize, status } = params;
  const offset = (page - 1) * pageSize;

  let items: Invoice[];
  if (status && offset >= MASTER_SCAN_OFFSET) {
    items = index.sorted
      .filter((invoice) => matchesScope(invoice, params))
      .slice(offset, offset + pageSize)
      .filter((invoice) => invoice.status === status);
  } else {
    items = filterInvoices(index, params).slice(offset, offset + pageSize);
  }

  const total = countMatching(index, params);
  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}
