import { describe, expect, it } from 'vitest';
import { parseFilters, parseListParams } from '../src/server/invoices/params';

describe('parseListParams', () => {
  it('usa valores por defecto', () => {
    expect(parseListParams({})).toEqual({ page: 1, pageSize: 10 });
  });

  it('acepta estado, fechas y texto validos', () => {
    const params = parseListParams({ status: 'paid', from: '2025-04-01', to: '2025-04-30', q: ' aurora ' });
    expect(params).toMatchObject({ status: 'paid', from: '2025-04-01', to: '2025-04-30', q: 'aurora' });
  });

  it('descarta estados y fechas invalidos', () => {
    const filters = parseFilters({ status: 'otro', from: '01/04/2025', to: '2025-13-45' });
    expect(filters).toEqual({});
  });

  it('corrige pagina y tamano fuera de rango', () => {
    expect(parseListParams({ page: '-3', pageSize: '7' })).toEqual({ page: 1, pageSize: 10 });
    expect(parseListParams({ page: '4', pageSize: '25' })).toEqual({ page: 4, pageSize: 25 });
  });
});
