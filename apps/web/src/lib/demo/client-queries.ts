import type { ServiceOrderStatus } from '@conectae/shared';
import { pendingPayment, pendingQuote } from './domain';
import type { DemoState, ServiceOrder } from './model';

/** Consultas da área do cliente. Na API, viram endpoints que já filtram pelo dono. */

const CLOSED: ServiceOrderStatus[] = ['COMPLETED', 'CANCELLED', 'QUOTE_DECLINED'];
const QUOTING: ServiceOrderStatus[] = ['REQUESTED', 'QUOTE_SENT'];

export type OrderFilter = 'ativos' | 'orcamento' | 'concluidos';

export const orderFilters: Record<OrderFilter, (order: ServiceOrder) => boolean> = {
  ativos: (order) => !CLOSED.includes(order.status) && !QUOTING.includes(order.status),
  orcamento: (order) => QUOTING.includes(order.status),
  concluidos: (order) => order.status === 'COMPLETED',
};

export const isOrderFilter = (value: string): value is OrderFilter => value in orderFilters;

const newestFirst = (a: ServiceOrder, b: ServiceOrder) => b.createdAt.localeCompare(a.createdAt);

export const clientOrders = (state: DemoState, clientId: string) =>
  state.orders.filter((order) => order.clientId === clientId).sort(newestFirst);

export function clientSummary(state: DemoState, clientId: string) {
  const orders = clientOrders(state, clientId);
  const ids = new Set(orders.map((order) => order.id));
  const reviews = state.reviews.filter((review) => ids.has(review.orderId));
  const satisfied = reviews.filter((review) => review.rating >= 4).length;
  return {
    total: orders.length,
    active: orders.filter(orderFilters.ativos).length,
    quoting: orders.filter(orderFilters.orcamento).length,
    completed: orders.filter(orderFilters.concluidos).length,
    /** Percentual de avaliações com nota 4 ou 5. `null` enquanto não houver avaliação. */
    satisfaction: reviews.length ? Math.round((satisfied / reviews.length) * 100) : null,
  };
}

/** Pedidos para a tela inicial: os abertos primeiro, depois os encerrados mais recentes. */
export function recentOrders(state: DemoState, clientId: string, limit = 5) {
  const orders = clientOrders(state, clientId);
  const open = orders.filter((order) => !CLOSED.includes(order.status));
  const closed = orders.filter((order) => CLOSED.includes(order.status));
  return [...open, ...closed].slice(0, limit);
}

export interface ClientNotification {
  orderId: string;
  title: string;
  detail: string;
  at: string;
}

/** O que depende de uma ação do cliente. O contador do menu é o tamanho desta lista. */
export function clientNotifications(state: DemoState, clientId: string): ClientNotification[] {
  return clientOrders(state, clientId).flatMap((order): ClientNotification[] => {
    const item = (title: string, at = order.createdAt) => [
      { orderId: order.id, title, detail: `${order.title}, pedido ${order.number}`, at },
    ];
    const quote = pendingQuote(state, order.id);
    if (quote) {
      return item(
        quote.kind === 'ADDITIONAL'
          ? 'Orçamento complementar para responder'
          : 'Orçamento para responder',
        quote.createdAt,
      );
    }
    const payment = pendingPayment(state, order.id);
    if (payment) return item('Pagamento pendente', payment.createdAt);
    if (order.status === 'AWAITING_CONFIRMATION') return item('Confira e confirme a conclusão');
    const reviewed = state.reviews.some((review) => review.orderId === order.id);
    if (order.status === 'COMPLETED' && !reviewed) return item('Avalie o atendimento');
    return [];
  });
}
