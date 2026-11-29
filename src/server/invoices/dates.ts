export interface RangeBounds {
  since: number;
  until: number;
}

export function parseDay(value: string): number {
  return Date.parse(`${value}T00:00:00Z`);
}

export function isDayString(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parseDay(value));
}

export function rangeBounds(from?: string, to?: string): RangeBounds {
  return {
    since: from ? parseDay(from) : Number.NEGATIVE_INFINITY,
    until: to ? parseDay(to) + 24 * 60 * 60 * 1000 : Number.POSITIVE_INFINITY,
  };
}

export function withinRange(issuedAt: string, bounds: RangeBounds): boolean {
  const time = parseDay(issuedAt);
  return time >= bounds.since && time < bounds.until;
}
