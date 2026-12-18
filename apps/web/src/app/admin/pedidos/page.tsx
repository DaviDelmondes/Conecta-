'use client';

import { useState } from 'react';
import { formatCents, type ServiceOrderStatus } from '@conectae/shared';
import { Badge, Empty, List, ListRow, PageHeader } from '@/components/ui';
import { orderAmounts } from '@/lib/demo/domain';
import { userName, usePanel } from '@/lib/demo/store';
import { formatDate, orderLabels } from '@/lib/labels';

export default function AdminOrdersPage() {
  const { state } = usePanel();
  const [filter, setFilter] = useState('ALL');
  const orders = state.orders.filter((item) => filter === 'ALL' || item.status === filter);
  return (
    <>
      <PageHeader title="Pedidos">
        <label className="flex items-center gap-2">
          <span className="text-muted">Situação</span>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2 font-medium"
          >
            <option value="ALL">Todas</option>
            {(Object.keys(orderLabels) as ServiceOrderStatus[]).map((status) => (
              <option key={status} value={status}>
                {orderLabels[status].text}
              </option>
            ))}
          </select>
        </label>
      </PageHeader>
      {orders.length === 0 ? (
        <Empty>Nenhum pedido nesta situação.</Empty>
      ) : (
        <List>
          {orders.map((order) => (
            <ListRow
              key={order.id}
              href={`/admin/pedidos/detalhe?id=${order.id}`}
              title={order.title}
              meta={`Pedido ${order.number}, ${userName(state, order.clientId)}, ${formatDate(order.createdAt)}`}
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
