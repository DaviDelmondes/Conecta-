'use client';

import { Badge, ButtonLink, Empty, List, ListRow, PageHeader } from '@/components/ui';
import { usePanel } from '@/lib/demo/store';
import { formatDate, requestLabels } from '@/lib/labels';

export default function RequestsPage() {
  const { state, user } = usePanel();
  const requests = state.requests.filter((item) => item.clientId === user.id);
  const create = <ButtonLink href="/cliente/solicitacoes/nova">Pedir um serviço</ButtonLink>;
  return (
    <>
      <PageHeader title="Solicitações">{requests.length > 0 && create}</PageHeader>
      {requests.length === 0 ? (
        <Empty action={create}>
          Você ainda não pediu nenhum serviço. Descreva o que precisa e receba propostas.
        </Empty>
      ) : (
        <List>
          {requests.map((request) => {
            const count = state.proposals.filter((item) => item.requestId === request.id).length;
            return (
              <ListRow
                key={request.id}
                href={`/cliente/solicitacoes/detalhe?id=${request.id}`}
                title={request.title}
                meta={`Criada em ${formatDate(request.createdAt)}, ${count === 1 ? '1 proposta' : `${count} propostas`}`}
                aside={<Badge label={requestLabels[request.status]} />}
              />
            );
          })}
        </List>
      )}
    </>
  );
}
