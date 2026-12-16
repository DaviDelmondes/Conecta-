/** Dinheiro é sempre inteiro em centavos (BRL). Nunca usar ponto flutuante em cálculos. */

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatCents(cents: number): string {
  return brl.format(cents / 100);
}

/** Lê "1.250,50" como 125050 sem passar por ponto flutuante. Devolve null se inválido. */
export function parseCents(text: string): number | null {
  const match = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/.exec(text.trim());
  if (!match?.[1]) return null;
  const whole = match[1].replaceAll('.', '');
  const cents = Number(whole + (match[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? cents : null;
}

export function sumCents(items: readonly { priceCents: number }[]): number {
  return items.reduce((total, item) => total + item.priceCents, 0);
}
