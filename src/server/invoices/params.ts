import { INVOICE_STATUSES, type InvoiceFilters, type InvoiceStatus, type ListParams } from '../../shared/types';
import { isDayString } from './dates';
import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from './query';

type RawQuery = Record<string, unknown>;

function single(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim() !== '') {
    return value.trim();
  }
  return undefined;
}

function positiveInt(value: unknown, fallback: number): number {
  const text = single(value);
  const parsed = text === undefined ? Number.NaN : Number.parseInt(text, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function parseFilters(query: RawQuery): InvoiceFilters {
  const filters: InvoiceFilters = {};
  const status = single(query.status);
  if (status && (INVOICE_STATUSES as readonly string[]).includes(status)) {
    filters.status = status as InvoiceStatus;
  }
  const from = single(query.from);
  if (from && isDayString(from)) {
    filters.from = from;
  }
  const to = single(query.to);
  if (to && isDayString(to)) {
    filters.to = to;
  }
  const q = single(query.q);
  if (q) {
    filters.q = q;
  }
  return filters;
}

export function parseListParams(query: RawQuery): ListParams {
  const requested = positiveInt(query.pageSize, DEFAULT_PAGE_SIZE);
  const pageSize = (PAGE_SIZES as readonly number[]).includes(requested) ? requested : DEFAULT_PAGE_SIZE;
  return {
    ...parseFilters(query),
    page: positiveInt(query.page, 1),
    pageSize,
  };
}
