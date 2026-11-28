import express, { type Express } from 'express';
import type { Invoice } from '../shared/types';
import { buildIndex } from './invoices/invoiceIndex';
import { invoicesRouter } from './routes/invoices';

export function createApp(invoices: Invoice[]): Express {
  const app = express();
  const index = buildIndex(invoices);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', invoices: invoices.length });
  });
  app.use('/api/invoices', invoicesRouter(index));

  return app;
}
