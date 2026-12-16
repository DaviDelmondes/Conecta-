'use client';

import { formatCents } from '@conectae/shared';
import { Badge, ButtonLink, Empty, List, ListRow, PageHeader } from '@/components/ui';
import { currentSchedule, pendingPayment, pendingQuote } from '@/lib/demo/domain';
import { usePanel } from '@/lib/demo/store';
import { formatVisit, orderLabels } from '@/lib/labels';

const closed = ['COMPLETED', 'CANCELLED', 'QUOTE_DECLINED'];

export default function ClientHome() {
  const { state, user } = usePanel();
  const orders = state.orders.filter((item) => item.clientId === user.id);
  const open = orders.filter((item) => !closed.includes(item.status));

  const todo = orders.flatMap((order) => {
    const row = (title: string) => [
      { id: order.id, href: `/cliente/pedidos/detalhe?id=${order.id}`, title, meta: order.title },
    ];
    const quote = pendingQuote(state, order.id);
    if (quote) {
      const kind = quote.kind === 'ADDITIONAL' ? 'orçamento complementar' : 'orçamento';
      return row(`Responder ${kind} de ${formatCents(quote.totalCents)}`);
    }
    const payment = pendingPayment(state, order.id);
    if (payment) return row(`Pagar ${formatCents(payment.amountCents)}`);
    if (order.status === 'AWAITING_CONFIRMATION') return row('Conferir e confirmar a conclusão');
    return [];
  });

  return (
    <>
      <PageHeader title={`Olá, ${user.name.split(' ')[0]}`}>
        <ButtonLink href="/cliente/pedidos/novo">Pedir um serviço</ButtonLink>
      </PageHeader>
      <div className="space-y-10">
        <section>
          <h2 className="mb-4 text-xl font-semibold">Esperando por você</h2>
          {todo.length === 0 ? (
            <Empty>Nada pendente. Orçamentos, pagamentos e confirmações aparecem aqui.</Empty>
          ) : (
            <List>
              {todo.map(({ id, ...item }) => (
                <ListRow key={id} {...item} />
              ))}
            </List>
          )}
        </section>
        {open.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-semibold">Pedidos em andamento</h2>
            <List>
              {open.map((order) => {
                const schedule = currentSchedule(order);
                return (
                  <ListRow
                    key={order.id}
                    href={`/cliente/pedidos/detalhe?id=${order.id}`}
                    title={order.title}
                    meta={
                      order.status === 'SCHEDULED' && schedule
                        ? formatVisit(schedule.startsAt)
                        : `Pedido ${order.number}`
                    }
                    aside={<Badge label={orderLabels[order.status]} />}
                  />
                );
              })}
            </List>
          </section>
        )}
      </div>
    </>
  );
}
