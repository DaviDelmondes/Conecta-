import { describe, expect, it } from 'vitest';
import { clientNotifications, clientSummary, recentOrders } from './client-queries';
import type { DemoState } from './model';
import { seed } from './seed';

const empty: DemoState = { ...seed, orders: [], reviews: [], quotes: [], payments: [] };

describe('consultas do cliente', () => {
  it('não mistura pedidos de outros clientes', () => {
    const ids = new Set(recentOrders(seed, 'cli-ana', 50).map((order) => order.clientId));
    expect([...ids]).toEqual(['cli-ana']);
  });

  it('separa ativos, em orçamento e concluídos sem contar duas vezes', () => {
    const summary = clientSummary(seed, 'cli-ana');
    expect(summary.active + summary.quoting + summary.completed).toBeLessThanOrEqual(summary.total);
  });

  it('satisfação fica vazia sem avaliações, em vez de 0%', () => {
    expect(clientSummary(empty, 'cli-ana').satisfaction).toBeNull();
  });

  it('calcula a satisfação pelas notas 4 e 5', () => {
    const order = seed.orders.find((item) => item.clientId === 'cli-ana')!;
    const state: DemoState = {
      ...seed,
      reviews: [
        { id: 'a', orderId: order.id, rating: 5, comment: '', createdAt: order.createdAt },
        { id: 'b', orderId: order.id, rating: 2, comment: '', createdAt: order.createdAt },
      ],
    };
    expect(clientSummary(state, 'cli-ana').satisfaction).toBe(50);
  });

  it('lista os abertos antes dos encerrados', () => {
    const closed = ['COMPLETED', 'CANCELLED', 'QUOTE_DECLINED'];
    const flags = recentOrders(seed, 'cli-ana', 50).map((order) => closed.includes(order.status));
    expect(flags).toEqual([...flags].sort((a, b) => Number(a) - Number(b)));
  });

  it('avisa sobre orçamento e pagamento pendentes só do próprio cliente', () => {
    const notes = clientNotifications(seed, 'cli-ana');
    const own = new Set(seed.orders.filter((o) => o.clientId === 'cli-ana').map((o) => o.id));
    expect(notes.every((note) => own.has(note.orderId))).toBe(true);
    expect(clientNotifications(empty, 'cli-ana')).toEqual([]);
  });
});
