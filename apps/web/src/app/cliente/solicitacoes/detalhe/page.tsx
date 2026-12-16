'use client';

import { formatCents } from '@conectae/shared';
import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@/lib/use-query';
import {
  Badge,
  Button,
  ButtonLink,
  Empty,
  Facts,
  PageHeader,
  Rating,
  Section,
  Table,
} from '@/components/ui';
import {
  cancelRequest,
  formatAddress,
  formatArea,
  isProposalActive,
  latestVersion,
  publishRequest,
  ratingOf,
} from '@/lib/demo/domain';
import { run, userName, usePanel } from '@/lib/demo/store';
import { formatDate, formatDays, proposalLabels, requestLabels } from '@/lib/labels';

const sorters = {
  price: 'Menor valor',
  time: 'Menor prazo',
  rating: 'Melhor avaliação',
} as const;

export default function RequestPage() {
  const id = useQuery('id');
  const { state, user } = usePanel();
  const [sort, setSort] = useState<keyof typeof sorters>('price');
  const [cancelling, setCancelling] = useState(false);
  const request = state.requests.find((item) => item.id === id && item.clientId === user.id);
  if (!request) return <Empty>Não encontramos esta solicitação na sua conta.</Empty>;

  const contract = state.contracts.find((item) => item.requestId === request.id);
  const open = ['DRAFT', 'OPEN', 'NEGOTIATING'].includes(request.status);
  const rows = state.proposals
    .filter((item) => item.requestId === request.id)
    .map((proposal) => ({
      proposal,
      version: latestVersion(proposal),
      rating: ratingOf(state, proposal.professionalId),
    }))
    .sort((a, b) => {
      const active = Number(isProposalActive(b.proposal)) - Number(isProposalActive(a.proposal));
      if (active !== 0) return active;
      if (sort === 'time') return a.version.leadTimeDays - b.version.leadTimeDays;
      if (sort === 'rating') return (b.rating?.average ?? 0) - (a.rating?.average ?? 0);
      return a.version.priceCents - b.version.priceCents;
    });

  return (
    <>
      <PageHeader
        title={request.title}
        back={{ href: '/cliente/solicitacoes', label: 'solicitações' }}
        description={
          <>
            <Badge label={requestLabels[request.status]} />
            <span>Criada em {formatDate(request.createdAt)}</span>
          </>
        }
      >
        {request.status === 'DRAFT' && (
          <Button
            onClick={() =>
              run((s, ctx) => publishRequest(s, ctx, request.id), 'Solicitação publicada')
            }
          >
            Publicar
          </Button>
        )}
        {contract && (
          <ButtonLink href={`/cliente/contratacoes/detalhe?id=${contract.id}`}>
            Ver contratação
          </ButtonLink>
        )}
      </PageHeader>

      <div className="space-y-8">
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Propostas</h2>
            {rows.length > 1 && (
              <label className="flex items-center gap-2">
                <span className="text-muted">Ordenar por</span>
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value as keyof typeof sorters)}
                  className="rounded-lg border border-line bg-white px-3 py-2 font-medium"
                >
                  {Object.entries(sorters).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {rows.length === 0 ? (
            <Empty>
              {request.status === 'DRAFT'
                ? 'Publique a solicitação para começar a receber propostas.'
                : request.status === 'OPEN'
                  ? 'Os profissionais desta categoria já podem ver seu pedido. As propostas aparecem aqui.'
                  : 'Esta solicitação não recebeu propostas.'}
            </Empty>
          ) : (
            <Table head={['Profissional', 'Valor', 'Prazo', 'O que inclui', 'Situação']}>
              {rows.map(({ proposal, version, rating }) => (
                <tr key={proposal.id} className={isProposalActive(proposal) ? '' : 'text-muted'}>
                  <td className="min-w-44">
                    <Link
                      href={`/cliente/propostas/detalhe?id=${proposal.id}`}
                      className="font-semibold text-brand underline"
                    >
                      {userName(state, proposal.professionalId)}
                    </Link>
                    <span className="block text-sm">
                      <Rating value={rating} />
                    </span>
                  </td>
                  <td className="font-display text-xl font-bold whitespace-nowrap">
                    {formatCents(version.priceCents)}
                  </td>
                  <td className="whitespace-nowrap">{formatDays(version.leadTimeDays)}</td>
                  <td className="min-w-64">{version.scope}</td>
                  <td>
                    <Badge label={proposalLabels[proposal.status]} />
                  </td>
                </tr>
              ))}
            </Table>
          )}
        </section>

        <Section title="Seu pedido">
          <p className="mb-5 max-w-2xl">{request.description}</p>
          <Facts
            items={[
              ['Categoria', state.categories.find((c) => c.id === request.categoryId)?.name],
              ['Atendimento', request.mode === 'REMOTE' ? 'Remoto' : 'No local'],
              [
                'Endereço',
                request.mode === 'REMOTE'
                  ? formatArea(request.address)
                  : formatAddress(request.address),
              ],
              ['Arquivos', request.attachments.join(', ') || 'Nenhum'],
            ]}
          />
          {open && (
            <div className="mt-6 flex flex-wrap gap-3">
              {cancelling ? (
                <>
                  <Button
                    variant="danger"
                    onClick={() =>
                      run((s, ctx) => cancelRequest(s, ctx, request.id), 'Solicitação cancelada')
                    }
                  >
                    Confirmar cancelamento
                  </Button>
                  <Button variant="secondary" onClick={() => setCancelling(false)}>
                    Manter solicitação
                  </Button>
                </>
              ) : (
                <Button variant="danger" onClick={() => setCancelling(true)}>
                  Cancelar solicitação
                </Button>
              )}
            </div>
          )}
        </Section>
      </div>
    </>
  );
}
