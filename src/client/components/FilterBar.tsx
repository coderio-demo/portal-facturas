import { INVOICE_STATUSES, type InvoiceFilters, type InvoiceStatus } from '../../shared/types';
import { STATUS_LABELS } from '../format';

interface Props {
  filters: InvoiceFilters;
  onChange: (filters: InvoiceFilters) => void;
  exportHref: string;
}

export function FilterBar({ filters, onChange, exportHref }: Props) {
  const update = (patch: Partial<InvoiceFilters>) => onChange({ ...filters, ...patch });

  return (
    <form className="filters" onSubmit={(event) => event.preventDefault()}>
      <label>
        Cliente
        <input
          type="search"
          value={filters.q ?? ''}
          placeholder="Buscar por cliente"
          onChange={(event) => update({ q: event.target.value || undefined })}
        />
      </label>
      <label>
        Estado
        <select
          value={filters.status ?? ''}
          onChange={(event) => update({ status: (event.target.value || undefined) as InvoiceStatus | undefined })}
        >
          <option value="">Todos</option>
          {INVOICE_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </label>
      <label>
        Desde
        <input type="date" value={filters.from ?? ''} onChange={(event) => update({ from: event.target.value || undefined })} />
      </label>
      <label>
        Hasta
        <input type="date" value={filters.to ?? ''} onChange={(event) => update({ to: event.target.value || undefined })} />
      </label>
      <a className="button" href={exportHref} download>
        Exportar CSV
      </a>
    </form>
  );
}
