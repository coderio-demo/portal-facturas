import { describe, expect, it } from 'vitest';
import { CSV_HEADER, escapeCell, exportCsv, invoiceRow } from '../src/server/invoices/csv';
import { buildIndex } from '../src/server/invoices/invoiceIndex';
import { makeInvoice, seedIndex, seedInvoices } from './fixtures';

describe('csv', () => {
  it('escapa comas, comillas y saltos de linea', () => {
    expect(escapeCell('a,b')).toBe('"a,b"');
    expect(escapeCell('dice "hola"')).toBe('"dice ""hola"""');
    expect(escapeCell('linea 1\nlinea 2')).toBe('"linea 1\nlinea 2"');
    expect(escapeCell('simple')).toBe('simple');
  });

  it('formatea una fila con el monto a dos decimales', () => {
    const row = invoiceRow(makeInvoice({ id: 'F-1', customer: 'Foo, S.A.', amount: 12.5, status: 'paid' }));
    expect(row).toBe('F-1,"Foo, S.A.",2025-04-10,2025-05-10,12.50,USD,paid');
  });

  it('incluye el encabezado y una linea por factura sin filtros', () => {
    const lines = exportCsv(seedIndex, {}).trim().split('\r\n');
    expect(lines[0]).toBe(CSV_HEADER.join(','));
    expect(lines).toHaveLength(seedInvoices.length + 1);
  });

  it('exporta solo el estado pedido', () => {
    const index = buildIndex([
      makeInvoice({ id: 'A', status: 'paid' }),
      makeInvoice({ id: 'B', status: 'overdue' }),
    ]);
    const lines = exportCsv(index, { status: 'paid' }).trim().split('\r\n');
    expect(lines).toHaveLength(2);
    expect(lines[1]?.startsWith('A,')).toBe(true);
  });

  it('exporta el conjunto filtrado en el orden descendente del listado', () => {
    const index = buildIndex([
      makeInvoice({ id: 'F-2025-0166', customer: 'Aurora', issuedAt: '2025-04-01', status: 'paid' }),
      makeInvoice({ id: 'F-2025-0013', customer: 'Aurora', issuedAt: '2025-04-30', status: 'paid' }),
      makeInvoice({ id: 'F-OTHER-STATE', customer: 'Aurora', issuedAt: '2025-04-15', status: 'pending' }),
      makeInvoice({ id: 'F-OUTSIDE-RANGE', customer: 'Aurora', issuedAt: '2025-05-01', status: 'paid' }),
    ]);
    const lines = exportCsv(index, {
      status: 'paid',
      from: '2025-04-01',
      to: '2025-04-30',
      q: 'Aurora',
    }).trim().split('\r\n');

    expect(lines[0]).toBe(CSV_HEADER.join(','));
    expect(lines.slice(1).map((line) => line.split(',')[0])).toEqual(['F-2025-0013', 'F-2025-0166']);
    expect(lines.slice(1)).toHaveLength(2);
    expect(lines.join('\r\n')).not.toContain('F-OTHER-STATE');
    expect(lines.join('\r\n')).not.toContain('F-OUTSIDE-RANGE');
  });

  it('exporta todas las coincidencias aunque superen diez filas', () => {
    const invoices = Array.from({ length: 12 }, (_, index) =>
      makeInvoice({
        id: `F-${String(12 - index).padStart(3, '0')}`,
        customer: 'Aurora',
        issuedAt: `2025-04-${String(30 - index).padStart(2, '0')}`,
        status: 'paid',
      }),
    );
    const index = buildIndex(invoices);
    const lines = exportCsv(index, {
      status: 'paid',
      from: '2025-04-01',
      to: '2025-04-30',
      q: 'Aurora',
    }).trim().split('\r\n');

    expect(lines).toHaveLength(13);
    expect(lines.slice(1).map((line) => line.split(',')[0])).toEqual(invoices.map((invoice) => invoice.id));
  });
});
