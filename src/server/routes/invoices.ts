import { Router } from 'express';
import { exportCsv } from '../invoices/csv';
import type { InvoiceIndex } from '../invoices/invoiceIndex';
import { parseFilters, parseListParams } from '../invoices/params';
import { queryInvoices } from '../invoices/query';
import { totalsByStatus } from '../invoices/totals';

export function invoicesRouter(index: InvoiceIndex): Router {
  const router = Router();

  router.get('/', (req, res) => {
    res.json(queryInvoices(index, parseListParams(req.query)));
  });

  router.get('/totals', (req, res) => {
    res.json(totalsByStatus(index, parseFilters(req.query)));
  });

  router.get('/export.csv', (req, res) => {
    const csv = exportCsv(index, parseFilters(req.query));
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="facturas.csv"');
    res.send(csv);
  });

  router.get('/:id', (req, res) => {
    const invoice = index.byId.get(req.params.id);
    if (!invoice) {
      res.status(404).json({ error: 'Factura no encontrada' });
      return;
    }
    res.json(invoice);
  });

  return router;
}
