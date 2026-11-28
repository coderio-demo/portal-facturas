import type { Invoice, InvoiceFilters, ListParams, ListResult, StatusTotals } from '../shared/types';

function toQuery(values: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== '') {
      search.set(key, String(value));
    }
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Error ${response.status} al consultar ${url}`);
  }
  return (await response.json()) as T;
}

function filterQuery(filters: InvoiceFilters): Record<string, string | undefined> {
  return { status: filters.status, from: filters.from, to: filters.to, q: filters.q };
}

export function fetchInvoices(params: ListParams): Promise<ListResult> {
  return getJson(`/api/invoices${toQuery({ ...filterQuery(params), page: params.page, pageSize: params.pageSize })}`);
}

export function fetchTotals(filters: InvoiceFilters): Promise<StatusTotals> {
  return getJson(`/api/invoices/totals${toQuery(filterQuery(filters))}`);
}

export function fetchInvoice(id: string): Promise<Invoice> {
  return getJson(`/api/invoices/${encodeURIComponent(id)}`);
}

export function csvUrl(filters: InvoiceFilters): string {
  return `/api/invoices/export.csv${toQuery(filterQuery(filters))}`;
}
