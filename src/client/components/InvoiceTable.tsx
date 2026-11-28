import type { Invoice } from '../../shared/types';
import { formatDay, formatMoney, STATUS_LABELS } from '../format';

interface Props {
  items: Invoice[];
  onSelect: (id: string) => void;
}

export function InvoiceTable({ items, onSelect }: Props) {
  if (items.length === 0) {
    return <p className="empty">No hay facturas para los filtros elegidos.</p>;
  }
  return (
    <table>
      <thead>
        <tr>
          <th>Numero</th>
          <th>Cliente</th>
          <th>Emision</th>
          <th>Vencimiento</th>
          <th className="num">Monto</th>
          <th>Estado</th>
        </tr>
      </thead>
      <tbody>
        {items.map((invoice) => (
          <tr key={invoice.id}>
            <td>
              <button type="button" className="link" onClick={() => onSelect(invoice.id)}>
                {invoice.id}
              </button>
            </td>
            <td>{invoice.customer}</td>
            <td>{formatDay(invoice.issuedAt)}</td>
            <td>{formatDay(invoice.dueDate)}</td>
            <td className="num">{formatMoney(invoice.amount, invoice.currency)}</td>
            <td>
              <span className={`badge badge-${invoice.status}`}>{STATUS_LABELS[invoice.status]}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
