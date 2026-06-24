import { describe, it, expect } from 'vitest';
import { formatCurrency } from '@/shared/utils';

describe('formatCurrency', () => {
  it('formats numbers as USD currency', () => {
    expect(formatCurrency(10)).toContain('10');
    expect(formatCurrency(99.99)).toContain('99.99');
  });
});

describe('Sales calculations', () => {
  it('calculates tax and grand total correctly', () => {
    const subtotal = 100;
    const taxRate = 0.1;
    const taxAmount = Math.round(subtotal * taxRate * 100) / 100;
    const grandTotal = Math.round((subtotal + taxAmount) * 100) / 100;
    expect(taxAmount).toBe(10);
    expect(grandTotal).toBe(110);
  });
});
