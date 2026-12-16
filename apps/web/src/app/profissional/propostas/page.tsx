'use client';

import { formatCents } from '@conectae/shared';
import { Badge, ButtonLink, Empty, List, ListRow, PageHeader } from '@/components/ui';
import { isProposalActive, latestVersion, viewRequestAsProfessional } from '@/lib/demo/domain';
import { usePanel } from '@/lib/demo/store';
import { proposalLabels } from '@/lib/labels';

export default function ProposalsPage() {
  const { state, user } = usePanel();
  const proposals = state.proposals.filter((item) => item.professionalId === user.id).toReversed();
  return (
    <>
      <PageHeader title="Propostas" />
      {proposals.length === 0 ? (
        <Empty
          action={<ButtonLink href="/profissional/oportunidades">Ver oportunidades</ButtonLink>}
        >
          Você ainda não enviou propostas.
        </Empty>
      ) : (
        <List>
          {proposals.map((proposal) => {
            const version = latestVersion(proposal);
            const turn =
              version.author === 'CLIENT' ? 'O cliente aguarda você' : 'Aguardando o cliente';
            return (
              <ListRow
                key={proposal.id}
                href={`/profissional/propostas/detalhe?id=${proposal.id}`}
                title={viewRequestAsProfessional(state, user.id, proposal.requestId)?.title ?? ''}
                meta={isProposalActive(proposal) ? turn : 'Negociação encerrada'}
                aside={
                  <>
                    <strong>{formatCents(version.priceCents)}</strong>
                    <Badge label={proposalLabels[proposal.status]} />
                  </>
                }
              />
            );
          })}
        </List>
      )}
    </>
  );
}
