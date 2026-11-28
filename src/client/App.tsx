import { useState } from 'react';
import type { InvoiceFilters } from '../shared/types';
import { csvUrl } from './api';
import { FilterBar } from './components/FilterBar';
import { InvoiceDetail } from './components/InvoiceDetail';
import { InvoiceTable } from './components/InvoiceTable';
import { Pagination } from './components/Pagination';
import { TotalsStrip } from './components/TotalsStrip';
import { useInvoices } from './hooks/useInvoices';

export function App() {
  const [filters, setFilters] = useState<InvoiceFilters>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState<string | null>(null);
  const { result, totals, loading, error } = useInvoices(filters, page, pageSize);

  const changeFilters = (next: InvoiceFilters) => {
    setFilters(next);
    setPage(1);
  };

  return (
    <main>
      <h1>Portal de facturas</h1>
      <TotalsStrip totals={totals} />
      <FilterBar filters={filters} onChange={changeFilters} exportHref={csvUrl(filters)} />
      {error && <p role="alert">{error}</p>}
      {loading && !result && <p>Cargando facturas...</p>}
      {result && (
        <>
          <InvoiceTable items={result.items} onSelect={setSelected} />
          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            total={result.total}
            pageSize={result.pageSize}
            onPage={setPage}
            onPageSize={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        </>
      )}
      {selected && <InvoiceDetail id={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}
