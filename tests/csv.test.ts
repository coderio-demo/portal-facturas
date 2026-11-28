import { describe, expect, it } from 'vitest';
import { CSV_HEADER, escapeCell, exportCsv, invoiceRow } from '../src/server/invoices/csv';
import { buildIndex } from '../src/server/invoices/invoiceIndex';
import { makeInvoice, seedIndex, seedInvoices } from './fixtures';

describe('csv', () => {
  it('escapa comas, comillas y saltos de linea', () => {
    expect(escapeCell('a,b')).toBe('"a,b"');
    expect(escapeCell('dice "hola"')).toBe('"dice ""hola"""');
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
});
