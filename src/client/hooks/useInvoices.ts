import { useEffect, useState } from 'react';
import type { InvoiceFilters, ListResult, StatusTotals } from '../../shared/types';
import { fetchInvoices, fetchTotals } from '../api';

interface State {
  result: ListResult | null;
  totals: StatusTotals | null;
  loading: boolean;
  error: string | null;
}

export function useInvoices(filters: InvoiceFilters, page: number, pageSize: number): State {
  const [state, setState] = useState<State>({ result: null, totals: null, loading: true, error: null });
  const { status, from, to, q } = filters;

  useEffect(() => {
    let cancelled = false;
    setState((previous) => ({ ...previous, loading: true, error: null }));
    Promise.all([fetchInvoices({ status, from, to, q, page, pageSize }), fetchTotals({ from, to, q })])
      .then(([result, totals]) => {
        if (!cancelled) {
          setState({ result, totals, loading: false, error: null });
        }
      })
      .catch((error: Error) => {
        if (!cancelled) {
          setState((previous) => ({ ...previous, loading: false, error: error.message }));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [status, from, to, q, page, pageSize]);

  return state;
}
