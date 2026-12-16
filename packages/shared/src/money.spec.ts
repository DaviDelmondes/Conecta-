import { describe, expect, it } from 'vitest';
import { parseHundredths, splitAmount } from './money.js';

describe('splitAmount', () => {
  it('arredonda a comissão para baixo e a soma fecha com o total', () => {
    expect(splitAmount(9_999, 1_250)).toEqual({ commissionCents: 1_249, professionalCents: 8_750 });
    for (const total of [0, 1, 33, 10_001, 987_654]) {
      const split = splitAmount(total, 1_175);
      expect(split.commissionCents + split.professionalCents).toBe(total);
    }
  });

  it('recusa valores fracionados e comissão fora da faixa', () => {
    expect(() => splitAmount(10.5, 1_000)).toThrow(RangeError);
    expect(() => splitAmount(1_000, 10_001)).toThrow(RangeError);
  });
});

describe('parseHundredths', () => {
  it.each([
    ['350', 35_000],
    ['1.250,5', 125_050],
    ['0,29', 29],
  ])('lê %s', (text, expected) => {
    expect(parseHundredths(text)).toBe(expected);
  });

  it.each(['', '-10', '10.5', '1,234', 'abc'])('recusa "%s"', (text) => {
    expect(parseHundredths(text)).toBeNull();
  });
});
