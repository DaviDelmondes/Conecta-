'use client';

import { formatRate } from '@conectae/shared';
import { useRouter } from 'next/navigation';
import { useQuery } from '@/lib/use-query';
import { TermsForm } from '@/components/negotiation';
import { ButtonLink, Empty, Facts, PageHeader, Section } from '@/components/ui';
import { commissionFor, sendProposal, viewRequestAsProfessional } from '@/lib/demo/domain';
import { newId, run, usePanel } from '@/lib/demo/store';
import { formatDate } from '@/lib/labels';

export default function OpportunityPage() {
  const id = useQuery('id');
  const router = useRouter();
  const { state, user } = usePanel();
  const request = viewRequestAsProfessional(state, user.id, id);
  if (!request) return <Empty>Este pedido não está disponível para você.</Empty>;

  const sent = state.proposals.find(
    (item) => item.requestId === id && item.professionalId === user.id,
  );
  return (
    <>
      <PageHeader
        title={request.title}
        back={{ href: '/profissional/oportunidades', label: 'oportunidades' }}
        description={`Publicado em ${formatDate(request.createdAt)}`}
      />
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Section title="O pedido">
          <p className="mb-5">{request.description}</p>
          <Facts
            items={[
              ['Categoria', state.categories.find((c) => c.id === request.categoryId)?.name],
              ['Atendimento', request.mode === 'REMOTE' ? 'Remoto' : 'No local'],
              ['Região', request.area],
              ['Arquivos', request.attachments.join(', ') || 'Nenhum'],
            ]}
          />
          {request.mode === 'ONSITE' && (
            <p className="mt-5 text-muted">
              O endereço completo aparece depois que o cliente contratar e pagar.
            </p>
          )}
        </Section>
        <Section title="Sua proposta">
          {sent ? (
            <ButtonLink href={`/profissional/propostas/detalhe?id=${sent.id}`}>
              Ver proposta enviada
            </ButtonLink>
          ) : (
            <>
              <p className="mb-4 text-muted">
                A comissão atual desta categoria é de{' '}
                {formatRate(commissionFor(state, request.categoryId))}, descontada do valor total. A
                taxa fica fixa a partir do aceite.
              </p>
              <TermsForm
                submitLabel="Enviar proposta"
                onSubmit={(terms) => {
                  const proposalId = newId();
                  const done = run(
                    (s, ctx) => sendProposal(s, ctx, { ...terms, id: proposalId, requestId: id }),
                    'Proposta enviada',
                  );
                  if (done) router.push(`/profissional/propostas/detalhe?id=${proposalId}`);
                  return false;
                }}
              />
            </>
          )}
        </Section>
      </div>
    </>
  );
}
