import { INVOICE_STATUSES, type StatusTotals } from '../../shared/types';
import { formatMoney, STATUS_LABELS } from '../format';

interface Props {
  totals: StatusTotals | null;
}

export function TotalsStrip({ totals }: Props) {
  if (!totals) {
    return null;
  }
  return (
    <ul className="totals" aria-label="Totales por estado">
      {INVOICE_STATUSES.map((status) => (
        <li key={status}>
          <span className={`badge badge-${status}`}>{STATUS_LABELS[status]}</span>
          <strong>{totals[status].count}</strong>
          <small>{formatMoney(totals[status].amount, 'USD')}</small>
        </li>
      ))}
    </ul>
  );
}
