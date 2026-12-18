'use client';

import { formatCents } from '@conectae/shared';
import Link from 'next/link';
import { Badge, ButtonLink, Empty, List, ListRow, PageHeader } from '@/components/ui';
import { isOrderFilter, orderFilters, type OrderFilter } from '@/lib/demo/client-queries';
import { orderAmounts } from '@/lib/demo/domain';
import { usePanel } from '@/lib/demo/store';
import { formatDate, orderLabels } from '@/lib/labels';
import { useQuery } from '@/lib/use-query';

const tabs: [OrderFilter | '', string][] = [
  ['', 'Todos'],
  ['ativos', 'Ativos'],
  ['orcamento', 'Em orçamento'],
  ['concluidos', 'Concluídos'],
];

export default function OrdersPage() {
  const { state, user } = usePanel();
  const query = useQuery('filtro');
  const filter = isOrderFilter(query) ? query : '';
  const orders = state.orders
    .filter((item) => item.clientId === user.id)
    .filter((item) => !filter || orderFilters[filter](item));
  return (
    <>
      <PageHeader title="Meus pedidos">
        <ButtonLink href="/cliente/pedidos/novo">Pedir um serviço</ButtonLink>
      </PageHeader>
      <nav aria-label="Filtrar pedidos" className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {tabs.map(([value, label]) => (
          <Link
            key={value}
            href={value ? `/cliente/pedidos?filtro=${value}` : '/cliente/pedidos'}
            aria-current={value === filter ? 'page' : undefined}
            className="rounded-full border border-line bg-white px-4 py-2 font-medium whitespace-nowrap transition-colors hover:border-brand aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-white"
          >
            {label}
          </Link>
        ))}
      </nav>
      {orders.length === 0 ? (
        <Empty>
          {filter
            ? 'Nenhum pedido nesta situação.'
            : 'Você ainda não pediu nenhum serviço. Escolha um do catálogo ou conte o problema.'}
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
