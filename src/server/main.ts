import { createApp } from './app';
import { loadInvoices } from './data/loadInvoices';

const port = Number(process.env.PORT ?? 3001);

createApp(loadInvoices()).listen(port, () => {
  console.log(`API de facturas escuchando en http://localhost:${port}`);
});
