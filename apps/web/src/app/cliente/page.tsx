'use client';

import { formatCents } from '@conectae/shared';
import { Badge, ButtonLink, Empty, List, ListRow, PageHeader } from '@/components/ui';
import { isContractActive, isProposalActive, latestVersion } from '@/lib/demo/domain';
import { userName, usePanel } from '@/lib/demo/store';
import { contractLabels, requestLabels } from '@/lib/labels';

export default function ClientHome() {
  const { state, user } = usePanel();
  const requests = state.requests.filter((item) => item.clientId === user.id);
  const contracts = state.contracts.filter((item) => item.clientId === user.id);
  const titleOf = (requestId: string) => requests.find((item) => item.id === requestId)?.title;

  const todo: { href: string; title: string; meta: string }[] = [];
  for (const contract of contracts) {
    const href = `/cliente/contratacoes/detalhe?id=${contract.id}`;
    const meta = titleOf(contract.requestId) ?? '';
    const extra = contract.priceChanges.find((item) => item.status === 'PENDING');
    if (contract.status === 'AWAITING_PAYMENT') {
      todo.push({ href, title: 'Pagar para liberar o início', meta });
    }
    if (contract.status === 'AWAITING_CONFIRMATION') {
      todo.push({ href, title: 'Conferir e confirmar a conclusão', meta });
    }
    if (extra && isContractActive(contract)) {
      const value = formatCents(extra.extraCents);
      todo.push({ href, title: `Responder pedido de valor adicional de ${value}`, meta });
    }
  }
  for (const proposal of state.proposals) {
    const title = titleOf(proposal.requestId);
    if (title && isProposalActive(proposal) && latestVersion(proposal).author === 'PROFESSIONAL') {
      const value = formatCents(latestVersion(proposal).priceCents);
      todo.push({
        href: `/cliente/propostas/detalhe?id=${proposal.id}`,
        title: `Avaliar proposta de ${userName(state, proposal.professionalId)}, ${value}`,
        meta: title,
      });
    }
  }

  const openRequests = requests.filter((item) => ['OPEN', 'NEGOTIATING'].includes(item.status));
  const openContracts = contracts.filter(
    (item) => item.status !== 'COMPLETED' && item.status !== 'CANCELLED',
  );

  return (
    <>
      <PageHeader title={`Olá, ${user.name.split(' ')[0]}`}>
        <ButtonLink href="/cliente/solicitacoes/nova">Pedir um serviço</ButtonLink>
      </PageHeader>
      <div className="space-y-10">
        <section>
          <h2 className="mb-4 text-xl font-semibold">Esperando por você</h2>
          {todo.length === 0 ? (
            <Empty>
              Nada pendente. Quando chegar uma proposta ou faltar uma confirmação, avisamos aqui.
            </Empty>
          ) : (
            <List>
              {todo.map((item) => (
                <ListRow key={item.href + item.title} {...item} />
              ))}
            </List>
          )}
        </section>
        {openContracts.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-semibold">Serviços contratados</h2>
            <List>
              {openContracts.map((contract) => (
                <ListRow
                  key={contract.id}
                  href={`/cliente/contratacoes/detalhe?id=${contract.id}`}
                  title={titleOf(contract.requestId) ?? ''}
                  meta={`Com ${userName(state, contract.professionalId)}`}
                  aside={<Badge label={contractLabels[contract.status]} />}
                />
              ))}
            </List>
          </section>
        )}
        {openRequests.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-semibold">Solicitações abertas</h2>
            <List>
              {openRequests.map((request) => {
                const count = state.proposals.filter(
                  (item) => item.requestId === request.id,
                ).length;
                return (
                  <ListRow
                    key={request.id}
                    href={`/cliente/solicitacoes/detalhe?id=${request.id}`}
                    title={request.title}
                    meta={count === 1 ? '1 proposta' : `${count} propostas`}
                    aside={<Badge label={requestLabels[request.status]} />}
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
