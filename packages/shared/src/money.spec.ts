import { describe, expect, it } from 'vitest';
import { parseCents, sumCents } from './money.js';

describe('parseCents', () => {
  it.each([
    ['350', 35_000],
    ['1.250,5', 125_050],
    ['0,29', 29],
  ])('lê %s', (text, expected) => {
    expect(parseCents(text)).toBe(expected);
  });

  it.each(['', '-10', '10.5', '1,234', 'abc'])('recusa "%s"', (text) => {
    expect(parseCents(text)).toBeNull();
  });
});

it('soma itens em centavos', () => {
  expect(sumCents([{ priceCents: 1_010 }, { priceCents: 2_020 }])).toBe(3_030);
  expect(sumCents([])).toBe(0);
});
