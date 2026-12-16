'use client';

import { formatCents } from '@conectae/shared';
import { Badge, ButtonLink, Empty, List, ListRow, PageHeader } from '@/components/ui';
import {
  isProposalActive,
  latestVersion,
  listOpportunities,
  viewRequestAsProfessional,
} from '@/lib/demo/domain';
import { userName, usePanel } from '@/lib/demo/store';
import { contractLabels } from '@/lib/labels';

export default function ProfessionalHome() {
  const { state, user } = usePanel();
  const titleOf = (requestId: string) =>
    viewRequestAsProfessional(state, user.id, requestId)?.title ?? '';
  const opportunities = listOpportunities(state, user.id);
  const contracts = state.contracts.filter(
    (item) =>
      item.professionalId === user.id && item.status !== 'COMPLETED' && item.status !== 'CANCELLED',
  );
  const counters = state.proposals.filter(
    (item) =>
      item.professionalId === user.id &&
      isProposalActive(item) &&
      latestVersion(item).author === 'CLIENT',
  );

  return (
    <>
      <PageHeader title={`Olá, ${user.name.split(' ')[0]}`} />
      <div className="space-y-10">
        {counters.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-semibold">Contrapropostas para responder</h2>
            <List>
              {counters.map((proposal) => (
                <ListRow
                  key={proposal.id}
                  href={`/profissional/propostas/detalhe?id=${proposal.id}`}
                  title={titleOf(proposal.requestId)}
                  meta={`O cliente propôs ${formatCents(latestVersion(proposal).priceCents)}`}
                />
              ))}
            </List>
          </section>
        )}
        <section>
          <h2 className="mb-4 text-xl font-semibold">Seus serviços</h2>
          {contracts.length === 0 ? (
            <Empty>Nenhum serviço em andamento.</Empty>
          ) : (
            <List>
              {contracts.map((contract) => (
                <ListRow
                  key={contract.id}
                  href={`/profissional/contratacoes/detalhe?id=${contract.id}`}
                  title={titleOf(contract.requestId)}
                  meta={`Para ${userName(state, contract.clientId)}`}
                  aside={<Badge label={contractLabels[contract.status]} />}
                />
              ))}
            </List>
          )}
        </section>
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Novas oportunidades</h2>
            {opportunities.length > 0 && (
              <ButtonLink href="/profissional/oportunidades" variant="secondary">
                Ver todas
              </ButtonLink>
            )}
          </div>
          {opportunities.length === 0 ? (
            <Empty>Nenhum pedido novo nas suas categorias.</Empty>
          ) : (
            <List>
              {opportunities.slice(0, 3).map((item) => (
                <ListRow
                  key={item.id}
                  href={`/profissional/oportunidades/detalhe?id=${item.id}`}
                  title={item.title}
                  meta={item.mode === 'REMOTE' ? 'Remoto' : item.area}
                />
              ))}
            </List>
          )}
        </section>
      </div>
    </>
  );
}
