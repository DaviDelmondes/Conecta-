'use client';

import { Badge, Empty, List, ListRow, PageHeader } from '@/components/ui';
import { listTechnicianOrders, type TechnicianOrderView } from '@/lib/demo/domain';
import { usePanel } from '@/lib/demo/store';
import { formatDate, formatVisit, orderLabels } from '@/lib/labels';

function Orders({ title, orders }: { title: string; orders: TechnicianOrderView[] }) {
  if (orders.length === 0) return null;
  return (
    <section>
      <h2 className="mb-4 text-xl font-semibold">{title}</h2>
      <List>
        {orders.map((order) => (
          <ListRow
            key={order.id}
            href={`/tecnico/atendimento?id=${order.id}`}
            title={order.title}
            meta={
              order.personal
                ? `${formatVisit(order.startsAt)}, ${order.personal.address ?? 'remoto'}`
                : `Pedido ${order.number}, ${formatDate(order.startsAt)}`
            }
            aside={<Badge label={orderLabels[order.status]} />}
          />
        ))}
      </List>
    </section>
  );
}

export default function TechnicianHome() {
  const { state, user } = usePanel();
  const orders = listTechnicianOrders(state, user.id);
  const current = orders.filter((item) => item.status === 'IN_PROGRESS');
  const next = orders.filter((item) => item.status === 'SCHEDULED');
  const others = orders.filter((item) => !current.includes(item) && !next.includes(item));
  return (
    <>
      <PageHeader title="Meus atendimentos" />
      <div className="space-y-10">
        {current.length + next.length === 0 && (
          <Empty>Nenhum atendimento marcado. Os novos aparecem aqui quando forem atribuídos.</Empty>
        )}
        <Orders title="Em atendimento" orders={current} />
        <Orders title="Próximos" orders={next} />
        <Orders title="Encerrados" orders={others.reverse()} />
      </div>
    </>
  );
}
