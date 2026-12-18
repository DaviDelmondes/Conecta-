import { describe, expect, it } from 'vitest';
import {
  clientDetail,
  clientRows,
  netCents,
  overview,
  paginate,
  paymentRows,
  paymentTotals,
  revenueSeries,
} from './admin-queries';
import { seed } from './seed';

const now = new Date('2026-12-18T15:00:00.000Z');
const all = { group: null, period: null, search: '', now };

describe('consultas do admin', () => {
  it('receita líquida desconta reembolsos e ignora pendentes', () => {
    const refunded = seed.payments.find((item) => item.status === 'REFUNDED')!;
    const pending = seed.payments.find((item) => item.status === 'PENDING')!;
    expect(netCents(refunded)).toBe(0);
    expect(netCents(pending)).toBe(0);
  });

  it('o gráfico soma o mesmo valor que o card de faturamento', () => {
    for (const period of [7, 30, 90] as const) {
      const series = revenueSeries(seed, period, now);
      const sum = series.reduce((total, point) => total + point.cents, 0);
      expect(sum).toBe(overview(seed, period, now).revenueCents);
      expect(series.every((point) => Number.isInteger(point.cents))).toBe(true);
    }
  });

  it('tem um ponto por dia em 7 e 30 dias e por semana em 90', () => {
    expect(revenueSeries(seed, 7, now)).toHaveLength(7);
    expect(revenueSeries(seed, 30, now)).toHaveLength(30);
    expect(revenueSeries(seed, 90, now)).toHaveLength(13);
  });

  it('filtra pagamentos por situação e busca por cliente ou número do pedido', () => {
    const pending = paymentRows(seed, { ...all, group: 'pendente' });
    expect(pending.every((row) => row.payment.status === 'PENDING')).toBe(true);
    const refunded = paymentRows(seed, { ...all, group: 'reembolsado' });
    expect(refunded.length).toBeGreaterThan(0);
    expect(paymentRows(seed, { ...all, search: '#1007' }).map((row) => row.order.number)).toEqual([
      1007,
    ]);
    expect(
      paymentRows(seed, { ...all, search: 'padaria' }).every(
        (row) => row.client?.id === 'cli-aurora',
      ),
    ).toBe(true);
  });

  it('totais da lista batem com as linhas', () => {
    const rows = paymentRows(seed, all);
    const totals = paymentTotals(rows);
    expect(totals.pendingCents).toBe(18_000);
    expect(totals.receivedCents).toBe(
      rows.reduce((total, row) => total + netCents(row.payment), 0),
    );
  });

  it('paginação não passa da última página', () => {
    const result = paginate([1, 2, 3, 4, 5], 9, 2);
    expect(result).toEqual({ items: [5], page: 3, pages: 3 });
  });

  it('lista só clientes, com pedidos e total gasto', () => {
    const rows = clientRows(seed, '');
    expect(rows.every((row) => row.user.roles.includes('CLIENT'))).toBe(true);
    expect(clientRows(seed, 'nunes')[0]?.user.companyName).toBe('Escritório Nunes Contabilidade');
    const detail = clientDetail(seed, 'cli-aurora')!;
    const row = rows.find((item) => item.user.id === 'cli-aurora')!;
    expect(detail.spentCents).toBe(row.spentCents);
    expect(clientDetail(seed, 'eq-bruna')).toBeNull();
  });
});
