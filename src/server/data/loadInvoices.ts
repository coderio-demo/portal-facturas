import type { Invoice } from '../../shared/types';
import seed from './invoices.json';

export function loadInvoices(): Invoice[] {
  return (seed as Invoice[]).map((invoice) => ({ ...invoice, items: invoice.items.map((item) => ({ ...item })) }));
}
