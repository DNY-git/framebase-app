import { describe, it, expect } from 'vitest';
import { monthKeyOf, monthlyTrendStart } from './dashboard.service';

describe('monthKeyOf', () => {
  it('zero-pads the month so keys match the Mongo %Y-%m aggregation format', () => {
    expect(monthKeyOf(new Date(2026, 7, 1))).toBe('2026-08');
    expect(monthKeyOf(new Date(2026, 10, 14))).toBe('2026-11');
    expect(monthKeyOf(new Date(2026, 0, 31))).toBe('2026-01');
    expect(monthKeyOf(new Date(2025, 11, 1))).toBe('2025-12');
  });
});

describe('monthlyTrendStart', () => {
  it('includes the current month and the preceding 5 or 11 months across year boundaries', () => {
    const now = new Date(2026, 2, 31, 15, 30);
    expect(monthlyTrendStart(now, 180)).toEqual(new Date(2025, 9, 1));
    expect(monthlyTrendStart(now, 365)).toEqual(new Date(2025, 3, 1));
  });
});
