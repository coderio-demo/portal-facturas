import { useEffect, useState } from 'react';
import type { Invoice } from '../../shared/types';
import { fetchInvoice } from '../api';
import { formatDay, formatMoney, STATUS_LABELS } from '../format';

interface Props {
  id: string;
  onClose: () => void;
}

export function InvoiceDetail({ id, onClose }: Props) {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchInvoice(id)
      .then((value) => {
        if (!cancelled) {
          setInvoice(value);
        }
      })
      .catch((reason: Error) => {
        if (!cancelled) {
          setError(reason.message);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <aside className="detail" aria-label="Detalle de factura">
      <button type="button" onClick={onClose}>
        Cerrar
      </button>
      {error && <p role="alert">{error}</p>}
      {!invoice && !error && <p>Cargando...</p>}
      {invoice && (
        <>
          <h2>Factura {invoice.id}</h2>
          <dl>
            <dt>Cliente</dt>
            <dd>{invoice.customer}</dd>
            <dt>Emision</dt>
            <dd>{formatDay(invoice.issuedAt)}</dd>
            <dt>Vencimiento</dt>
            <dd>{formatDay(invoice.dueDate)}</dd>
            <dt>Estado</dt>
            <dd>{STATUS_LABELS[invoice.status]}</dd>
            <dt>Monto</dt>
            <dd>{formatMoney(invoice.amount, invoice.currency)}</dd>
          </dl>
          <table>
            <thead>
              <tr>
                <th>Concepto</th>
                <th className="num">Cantidad</th>
                <th className="num">Precio</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.description}>
                  <td>{item.description}</td>
                  <td className="num">{item.quantity}</td>
                  <td className="num">{formatMoney(item.unitPrice, invoice.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </aside>
  );
}
