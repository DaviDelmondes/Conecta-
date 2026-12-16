'use client';

import { formatCents } from '@conectae/shared';
import { Badge, ButtonLink, Empty, List, ListRow, PageHeader } from '@/components/ui';
import { orderAmounts } from '@/lib/demo/domain';
import { usePanel } from '@/lib/demo/store';
import { formatDate, orderLabels } from '@/lib/labels';

export default function OrdersPage() {
  const { state, user } = usePanel();
  const orders = state.orders.filter((item) => item.clientId === user.id);
  return (
    <>
      <PageHeader title="Meus pedidos">
        <ButtonLink href="/cliente/pedidos/novo">Pedir um serviço</ButtonLink>
      </PageHeader>
      {orders.length === 0 ? (
        <Empty>
          Você ainda não pediu nenhum serviço. Escolha um do catálogo ou conte o problema.
        </Empty>
      ) : (
        <List>
          {orders.map((order) => (
            <ListRow
              key={order.id}
              href={`/cliente/pedidos/detalhe?id=${order.id}`}
              title={order.title}
              meta={`Pedido ${order.number}, ${formatDate(order.createdAt)}`}
              aside={
                <>
                  {order.snapshot && (
                    <strong>{formatCents(orderAmounts(state, order).totalCents)}</strong>
                  )}
                  <Badge label={orderLabels[order.status]} />
                </>
              }
            />
          ))}
        </List>
      )}
    </>
  );
}
