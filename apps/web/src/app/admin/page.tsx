'use client';

import { formatCents } from '@conectae/shared';
import { Badge, Empty, List, ListRow, PageHeader, Table } from '@/components/ui';
import { contractAmounts } from '@/lib/demo/domain';
import { userName, usePanel } from '@/lib/demo/store';
import { complaintLabels, formatDate, professionalLabels, requestLabels } from '@/lib/labels';
import type { ServiceRequestStatus } from '@conectae/shared';

export default function AdminHome() {
  const { state } = usePanel();
  const pending = state.professionals.filter((item) => item.status === 'PENDING_REVIEW');
  const complaints = state.complaints.filter((item) =>
    ['OPEN', 'UNDER_REVIEW'].includes(item.status),
  );
  const amounts = state.contracts.map((item) => contractAmounts(state, item));
  const sum = (key: 'netCents' | 'commissionCents') =>
    amounts.reduce((total, item) => total + item[key], 0);
  const figures: [string, string][] = [
    ['Volume pago, sem reembolsos', formatCents(sum('netCents'))],
    ['Comissão sobre esse volume', formatCents(sum('commissionCents'))],
    ['Contratações', String(state.contracts.length)],
    [
      'Profissionais aprovados',
      String(state.professionals.filter((item) => item.status === 'APPROVED').length),
    ],
  ];

  return (
    <>
      <PageHeader title="Visão geral" />
      <div className="space-y-10">
        <section>
          <h2 className="mb-4 text-xl font-semibold">Para decidir agora</h2>
          {pending.length + complaints.length === 0 ? (
            <Empty>Nenhum cadastro ou reclamação aguardando a equipe.</Empty>
          ) : (
            <List>
              {complaints.map((item) => (
                <ListRow
                  key={item.id}
                  href={`/admin/reclamacoes/detalhe?id=${item.id}`}
                  title={`Reclamação: ${item.reason}`}
                  meta={`${userName(state, item.authorId)}, ${formatDate(item.createdAt)}`}
                  aside={<Badge label={complaintLabels[item.status]} />}
                />
              ))}
              {pending.map((item) => (
                <ListRow
                  key={item.userId}
                  href={`/admin/profissionais/detalhe?id=${item.userId}`}
                  title={`Cadastro: ${userName(state, item.userId)}`}
                  meta={item.headline}
                  aside={<Badge label={professionalLabels[item.status]} />}
                />
              ))}
            </List>
          )}
        </section>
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
        <section>
          <h2 className="mb-4 text-xl font-semibold">Solicitações por situação</h2>
          <Table head={['Situação', 'Quantidade']}>
            {(Object.keys(requestLabels) as ServiceRequestStatus[]).map((status) => (
              <tr key={status}>
                <td>{requestLabels[status].text}</td>
                <td>{state.requests.filter((item) => item.status === status).length}</td>
              </tr>
            ))}
          </Table>
        </section>
      </div>
    </>
  );
}
