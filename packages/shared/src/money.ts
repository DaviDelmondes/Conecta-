/** Dinheiro é sempre inteiro em centavos; percentuais, inteiros em centésimos de % (1000 = 10%). */

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatCents(cents: number): string {
  return brl.format(cents / 100);
}

export function formatRate(rateBps: number): string {
  return `${(rateBps / 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;
}

/**
 * Lê "1.250,50" como 125050 sem passar por ponto flutuante.
 * Serve para reais (centavos) e percentuais (centésimos). Devolve null se inválido.
 */
export function parseHundredths(text: string): number | null {
  const match = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/.exec(text.trim());
  if (!match?.[1]) return null;
  const whole = match[1].replaceAll('.', '');
  const value = Number(whole + (match[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(value) ? value : null;
}

export interface AmountSplit {
  commissionCents: number;
  professionalCents: number;
}

/** Comissão arredondada para baixo; o profissional recebe o resto. A soma sempre fecha. */
export function splitAmount(totalCents: number, commissionBps: number): AmountSplit {
  if (!Number.isSafeInteger(totalCents) || totalCents < 0) {
    throw new RangeError('O valor deve ser um inteiro de centavos maior ou igual a zero.');
  }
  if (!Number.isInteger(commissionBps) || commissionBps < 0 || commissionBps > 10_000) {
    throw new RangeError('A comissão deve ficar entre 0% e 100%.');
  }
  const commissionCents = Math.floor((totalCents * commissionBps) / 10_000);
  return { commissionCents, professionalCents: totalCents - commissionCents };
}
