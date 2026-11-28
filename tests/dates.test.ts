import { describe, expect, it } from 'vitest';
import { isDayString, parseDay, rangeBounds, withinRange } from '../src/server/invoices/dates';

describe('dates', () => {
  it('parsea dias en UTC', () => {
    expect(parseDay('2025-04-01')).toBe(Date.UTC(2025, 3, 1));
  });

  it('valida el formato de dia', () => {
    expect(isDayString('2025-04-01')).toBe(true);
    expect(isDayString('2025-4-1')).toBe(false);
  });

  it('incluye el dia de inicio del rango', () => {
    expect(withinRange('2025-04-01', rangeBounds('2025-04-01', '2025-04-30'))).toBe(true);
  });

  it('excluye fechas anteriores al inicio y posteriores al fin', () => {
    const bounds = rangeBounds('2025-04-10', '2025-04-20');
    expect(withinRange('2025-04-09', bounds)).toBe(false);
    expect(withinRange('2025-04-15', bounds)).toBe(true);
    expect(withinRange('2025-04-25', bounds)).toBe(false);
  });

  it('sin limites acepta cualquier fecha', () => {
    expect(withinRange('2020-01-01', rangeBounds())).toBe(true);
  });
});
