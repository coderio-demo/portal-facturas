export const INVOICE_STATUSES = ['pending', 'paid', 'overdue', 'cancelled'] as const;

export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  customer: string;
  /** Fecha de emision, formato YYYY-MM-DD. */
  issuedAt: string;
  /** Fecha de vencimiento, formato YYYY-MM-DD. */
  dueDate: string;
  amount: number;
  currency: string;
  status: InvoiceStatus;
  items: InvoiceItem[];
}

export interface InvoiceFilters {
  status?: InvoiceStatus;
  from?: string;
  to?: string;
  q?: string;
}

export interface ListParams extends InvoiceFilters {
  page: number;
  pageSize: number;
}

export interface ListResult {
  items: Invoice[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface StatusTotal {
  count: number;
  amount: number;
}

export type StatusTotals = Record<InvoiceStatus, StatusTotal>;
