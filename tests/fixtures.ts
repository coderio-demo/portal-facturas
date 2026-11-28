import type { Invoice, InvoiceStatus } from '../src/shared/types';
import { loadInvoices } from '../src/server/data/loadInvoices';
import { buildIndex } from '../src/server/invoices/invoiceIndex';

export function makeInvoice(overrides: Partial<Invoice> & { id: string }): Invoice {
  return {
    customer: 'Cliente de prueba',
    issuedAt: '2025-04-10',
    dueDate: '2025-05-10',
    amount: 100,
    currency: 'USD',
    status: 'pending' as InvoiceStatus,
    items: [{ description: 'Servicio', quantity: 1, unitPrice: 100 }],
    ...overrides,
  };
}

export const seedInvoices = loadInvoices();
export const seedIndex = buildIndex(seedInvoices);
