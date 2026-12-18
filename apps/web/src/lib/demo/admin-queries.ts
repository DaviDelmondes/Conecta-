import type { PaymentStatus } from '@conectae/shared';
import type { DemoState, Payment, ServiceOrder, User } from './model';

/**
 * Consultas do painel administrativo. Na API viram endpoints só para ADMIN; as telas usam
 * apenas estas funções, então a troca pelo banco não muda os componentes.
 */

export type Period = 7 | 30 | 90;
export const periods: Period[] = [7, 30, 90];

const DAY = 86_400_000;
const timeZone = 'America/Sao_Paulo';
/** Dia no calendário de São Paulo ("2026-12-18"), para agrupar sem erro de fuso. */
const dayKey = (date: Date) => date.toLocaleDateString('en-CA', { timeZone });

/**
 * Os últimos N dias do calendário de São Paulo, contando hoje. O fuso de São Paulo não tem
 * horário de verão desde 2019, por isso o -03:00 fixo.
 */
export function periodRange(period: Period, now: Date) {
  const firstDay = dayKey(new Date(now.getTime() - (period - 1) * DAY));
  return { firstDay, start: Date.parse(`${firstDay}T00:00:00-03:00`), end: now.getTime() };
}

const within = (iso: string, range: { start: number; end: number }) => {
  const time = Date.parse(iso);
  return time >= range.start && time <= range.end;
};

/** Valor que ficou com a empresa: aprovado menos o que foi devolvido. */
const PAID: PaymentStatus[] = ['APPROVED', 'PARTIALLY_REFUNDED', 'REFUNDED', 'CHARGEBACK'];
export const netCents = (payment: Payment) =>
  PAID.includes(payment.status) && payment.status !== 'CHARGEBACK'
    ? payment.amountCents - payment.refundedCents
    : 0;

export const clientUsers = (state: DemoState) =>
  state.users.filter((user) => user.roles.includes('CLIENT'));

export const displayName = (user: Pick<User, 'name' | 'companyName'>) =>
  user.companyName ?? user.name;

export function overview(state: DemoState, period: Period, now: Date) {
  const range = periodRange(period, now);
  const payments = state.payments.filter((item) => within(item.createdAt, range));
  const pending = state.payments.filter((item) => item.status === 'PENDING');
  return {
    revenueCents: payments.reduce((total, item) => total + netCents(item), 0),
    orders: state.orders.filter((item) => within(item.createdAt, range)).length,
    clients: clientUsers(state).length,
    newClients: clientUsers(state).filter((item) => within(item.createdAt, range)).length,
    pendingPayments: pending.length,
    pendingCents: pending.reduce((total, item) => total + item.amountCents, 0),
  };
}

export interface RevenuePoint {
  /** Primeiro dia do intervalo ("2026-12-18"). */
  day: string;
  cents: number;
}

/** Receita por dia (7 e 30 dias) ou por semana (90 dias), com zeros nos dias sem venda. */
export function revenueSeries(state: DemoState, period: Period, now: Date): RevenuePoint[] {
  const range = periodRange(period, now);
  const bucketDays = period === 90 ? 7 : 1;
  const first = Date.parse(`${range.firstDay}T12:00:00Z`);
  const points = Array.from({ length: Math.ceil(period / bucketDays) }, (_, index) => ({
    day: dayKey(new Date(first + index * bucketDays * DAY)),
    cents: 0,
  }));
  for (const payment of state.payments) {
    const cents = netCents(payment);
    if (!cents || !within(payment.createdAt, range)) continue;
    const day = dayKey(new Date(payment.createdAt));
    const point = points.findLast((item) => item.day <= day);
    if (point) point.cents += cents;
  }
  return points;
}

// ---------------------------------------------------------------- pagamentos

export type PaymentGroup = 'pago' | 'pendente' | 'cancelado' | 'reembolsado' | 'contestado';

export const paymentGroups: Record<PaymentGroup, { label: string; statuses: PaymentStatus[] }> = {
  pago: { label: 'Pago', statuses: ['APPROVED'] },
  pendente: { label: 'Pendente', statuses: ['PENDING'] },
  cancelado: { label: 'Cancelado ou não aprovado', statuses: ['DECLINED'] },
  reembolsado: { label: 'Reembolsado', statuses: ['REFUNDED', 'PARTIALLY_REFUNDED'] },
  contestado: { label: 'Contestado no cartão', statuses: ['CHARGEBACK'] },
};

export interface PaymentRow {
  payment: Payment;
  order: ServiceOrder;
  client: User | null;
}

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export function paymentRows(
  state: DemoState,
  filters: { group: PaymentGroup | null; period: Period | null; search: string; now: Date },
): PaymentRow[] {
  const range = filters.period ? periodRange(filters.period, filters.now) : null;
  const term = normalize(filters.search.trim().replace(/^#/, ''));
  return state.payments
    .flatMap((payment) => {
      const order = state.orders.find((item) => item.id === payment.orderId);
      if (!order) return [];
      const client = state.users.find((item) => item.id === order.clientId) ?? null;
      return [{ payment, order, client }];
    })
    .filter(
      ({ payment }) =>
        !filters.group || paymentGroups[filters.group].statuses.includes(payment.status),
    )
    .filter(({ payment }) => !range || within(payment.createdAt, range))
    .filter(
      ({ payment, order, client }) =>
        !term ||
        normalize(
          `${client ? displayName(client) : ''} ${order.number} ${order.title} ${payment.gatewayReference ?? ''}`,
        ).includes(term),
    )
    .sort((a, b) => b.payment.createdAt.localeCompare(a.payment.createdAt));
}

export function paymentTotals(rows: PaymentRow[]) {
  return {
    receivedCents: rows.reduce((total, row) => total + netCents(row.payment), 0),
    pendingCents: rows
      .filter((row) => row.payment.status === 'PENDING')
      .reduce((total, row) => total + row.payment.amountCents, 0),
  };
}

export function paginate<T>(items: T[], page: number, size: number) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, page), pages);
  return { items: items.slice((current - 1) * size, current * size), page: current, pages };
}

// ---------------------------------------------------------------- clientes

export interface ClientRow {
  user: User;
  orders: number;
  spentCents: number;
}

export function clientRows(state: DemoState, search: string): ClientRow[] {
  const term = normalize(search.trim());
  return clientUsers(state)
    .filter(
      (user) =>
        !term ||
        normalize(
          `${user.name} ${user.companyName ?? ''} ${user.email} ${user.phone ?? ''}`,
        ).includes(term),
    )
    .map((user) => {
      const orders = state.orders.filter((order) => order.clientId === user.id);
      const ids = new Set(orders.map((order) => order.id));
      const spentCents = state.payments
        .filter((payment) => ids.has(payment.orderId))
        .reduce((total, payment) => total + netCents(payment), 0);
      return { user, orders: orders.length, spentCents };
    })
    .sort((a, b) => b.user.createdAt.localeCompare(a.user.createdAt));
}

export function clientDetail(state: DemoState, clientId: string) {
  const user = clientUsers(state).find((item) => item.id === clientId);
  if (!user) return null;
  const orders = state.orders
    .filter((order) => order.clientId === clientId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const ids = new Set(orders.map((order) => order.id));
  const payments = paymentRows(state, {
    group: null,
    period: null,
    search: '',
    now: new Date(),
  }).filter((row) => ids.has(row.order.id));
  return {
    user,
    orders,
    payments,
    spentCents: payments.reduce((total, row) => total + netCents(row.payment), 0),
  };
}
