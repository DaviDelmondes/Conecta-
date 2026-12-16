'use client';

import { formatCents } from '@conectae/shared';
import { Badge, Empty, List, ListRow, PageHeader } from '@/components/ui';
import { currentSchedule, orderAmounts } from '@/lib/demo/domain';
import type { ServiceOrder } from '@/lib/demo/model';
import { userName, usePanel } from '@/lib/demo/store';
import { complaintLabels, formatVisit, orderLabels } from '@/lib/labels';

function taskFor(order: ServiceOrder): string | null {
  if (order.status === 'CANCELLED') return null;
  if (order.cancellationRequest) return 'Responder pedido de cancelamento';
  if (order.status === 'REQUESTED') return 'Enviar orçamento';
  if (order.status === 'PAID') return 'Agendar e atribuir técnico';
  if (order.status === 'IN_PROGRESS' && order.extraNotices.some((item) => item.status === 'OPEN')) {
    return 'Avaliar aviso do técnico';
  }
  return null;
}

export default function AdminHome() {
  const { state } = usePanel();
  const complaints = state.complaints.filter(
    (item) => item.status === 'OPEN' || item.status === 'UNDER_REVIEW',
  );
  const tasks = state.orders.flatMap((order) => {
    const title = taskFor(order);
    return title ? [{ order, title }] : [];
  });
  const visits = state.orders
    .flatMap((order) => {
      const schedule = currentSchedule(order);
      return schedule && (order.status === 'SCHEDULED' || order.status === 'IN_PROGRESS')
        ? [{ order, schedule }]
        : [];
    })
    .sort((a, b) => a.schedule.startsAt.localeCompare(b.schedule.startsAt));

  const received = state.orders.reduce(
    (total, order) => total + orderAmounts(state, order).netCents,
    0,
  );
  const ratings = state.reviews.map((item) => item.rating);
  const average = ratings.reduce((total, value) => total + value, 0) / ratings.length;
  const figures: [string, string][] = [
    ['Recebido, sem reembolsos', formatCents(received)],
    ['Pedidos', String(state.orders.length)],
    [
      'Pedidos concluídos',
      String(state.orders.filter((item) => item.status === 'COMPLETED').length),
    ],
    [
      'Nota média',
      ratings.length > 0
        ? average.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
        : 'Sem notas',
    ],
  ];

  return (
    <>
      <PageHeader title="Visão geral" />
      <div className="space-y-10">
        <section>
          <h2 className="mb-4 text-xl font-semibold">Para resolver agora</h2>
          {tasks.length + complaints.length === 0 ? (
            <Empty>Nada esperando a administração.</Empty>
          ) : (
            <List>
              {complaints.map((item) => (
                <ListRow
                  key={item.id}
                  href={`/admin/reclamacoes/detalhe?id=${item.id}`}
                  title="Responder reclamação"
                  meta={item.reason}
                  aside={<Badge label={complaintLabels[item.status]} />}
                />
              ))}
              {tasks.map(({ order, title }) => (
                <ListRow
                  key={order.id}
                  href={`/admin/pedidos/detalhe?id=${order.id}`}
                  title={title}
                  meta={`${order.title}, ${userName(state, order.clientId)}`}
                  aside={<Badge label={orderLabels[order.status]} />}
                />
              ))}
            </List>
          )}
        </section>
        {visits.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-semibold">Agenda</h2>
            <List>
              {visits.map(({ order, schedule }) => (
                <ListRow
                  key={order.id}
                  href={`/admin/pedidos/detalhe?id=${order.id}`}
                  title={formatVisit(schedule.startsAt)}
                  meta={`${order.title}, com ${userName(state, schedule.technicianId)}`}
                  aside={<Badge label={orderLabels[order.status]} />}
                />
              ))}
            </List>
          </section>
        )}
        <section>
          <h2 className="mb-4 text-xl font-semibold">Números da operação</h2>
          <dl className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {figures.map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted">{label}</dt>
                <dd className="font-display text-3xl font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
