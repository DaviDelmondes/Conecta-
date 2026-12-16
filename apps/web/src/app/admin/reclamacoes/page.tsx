'use client';

import { Badge, Empty, List, ListRow, PageHeader } from '@/components/ui';
import { userName, usePanel } from '@/lib/demo/store';
import { complaintLabels, formatDate } from '@/lib/labels';

export default function ComplaintsPage() {
  const { state } = usePanel();
  return (
    <>
      <PageHeader title="Reclamações" />
      {state.complaints.length === 0 ? (
        <Empty>Nenhuma reclamação registrada.</Empty>
      ) : (
        <List>
          {state.complaints.map((item) => {
            const order = state.orders.find((entry) => entry.id === item.orderId);
            return (
              <ListRow
                key={item.id}
                href={`/admin/reclamacoes/detalhe?id=${item.id}`}
                title={item.reason}
                meta={`${userName(state, order?.clientId ?? '')}, pedido ${order?.number}, ${formatDate(item.createdAt)}`}
                aside={<Badge label={complaintLabels[item.status]} />}
              />
            );
          })}
        </List>
      )}
    </>
  );
}
