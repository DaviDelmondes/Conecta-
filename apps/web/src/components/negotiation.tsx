'use client';

import { formatCents } from '@conectae/shared';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { z } from 'zod';
import {
  Badge,
  Button,
  Choice,
  Empty,
  Input,
  Notice,
  PageHeader,
  Rating,
  Section,
  Textarea,
} from '@/components/ui';
import {
  acceptProposal,
  agreeWithClientTerms,
  counterProposal,
  declineProposal,
  formatArea,
  isProposalActive,
  latestVersion,
  ratingOf,
  sendMessage,
  withdrawProposal,
  type Terms,
} from '@/lib/demo/domain';
import { newId, run, userName, usePanel } from '@/lib/demo/store';
import type { Proposal } from '@/lib/demo/types';
import { formatDateTime, formatDays, proposalLabels } from '@/lib/labels';
import { required, termsSchema, useForm } from '@/lib/use-form';

const centsToInput = (cents: number) =>
  `${Math.floor(cents / 100)},${String(cents % 100).padStart(2, '0')}`;

export function TermsForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: Terms;
  submitLabel: string;
  onSubmit: (terms: Terms) => boolean;
}) {
  const { errors, formProps } = useForm(termsSchema, onSubmit);
  return (
    <form {...formProps} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Valor total (R$)"
          name="priceCents"
          inputMode="decimal"
          placeholder="250,00"
          defaultValue={initial && centsToInput(initial.priceCents)}
          error={errors.priceCents}
        />
        <Input
          label="Prazo (dias)"
          name="leadTimeDays"
          type="number"
          min={1}
          defaultValue={initial?.leadTimeDays}
          error={errors.leadTimeDays}
        />
      </div>
      <Textarea
        label="O que está incluído"
        name="scope"
        defaultValue={initial?.scope}
        error={errors.scope}
        hint="Diga também o que fica de fora, como peças e deslocamento."
      />
      <Button type="submit">{submitLabel}</Button>
    </form>
  );
}

function Chat({ proposal }: { proposal: Proposal }) {
  const { state, user } = usePanel();
  const messages = state.messages.filter((item) => item.proposalId === proposal.id);
  const { errors, formProps } = useForm(
    z.object({ text: required('Escreva uma mensagem.', 1_000) }),
    ({ text }) => run((s, ctx) => sendMessage(s, ctx, proposal.id, text)),
  );
  return (
    <Section title="Conversa">
      {messages.length === 0 ? (
        <p className="text-muted">Nenhuma mensagem ainda. Tire dúvidas antes de fechar.</p>
      ) : (
        <ol className="space-y-3">
          {messages.map((message) => {
            const mine = message.authorId === user.id;
            return (
              <li key={message.id} className={`max-w-[85%] ${mine ? 'ml-auto' : ''}`}>
                <p
                  className={`rounded-xl px-4 py-2.5 break-words ${mine ? 'bg-brand text-white' : 'bg-mist'}`}
                >
                  {message.text}
                </p>
                <p className={`mt-1 text-sm text-muted ${mine ? 'text-right' : ''}`}>
                  {mine ? 'Você' : userName(state, message.authorId)},{' '}
                  {formatDateTime(message.createdAt)}
                </p>
              </li>
            );
          })}
        </ol>
      )}
      <form {...formProps} className="mt-5 space-y-3">
        <Textarea
          label="Mensagem"
          name="text"
          rows={2}
          error={errors.text}
          hint="Não envie senhas nem dados de cartão por aqui."
        />
        <Button type="submit" variant="secondary">
          Enviar mensagem
        </Button>
      </form>
    </Section>
  );
}

function AcceptForm({ proposal }: { proposal: Proposal }) {
  const router = useRouter();
  const [access, setAccess] = useState(false);
  const [backup, setBackup] = useState(false);
  const version = latestVersion(proposal);

  function accept() {
    const contractId = newId();
    const done = run(
      (s, ctx) =>
        acceptProposal(s, ctx, {
          proposalId: proposal.id,
          contractId,
          accessAuthorized: access,
          backupWarningAccepted: backup,
        }),
      'Proposta aceita. Falta o pagamento.',
    );
    if (done) router.push(`/cliente/contratacoes/detalhe?id=${contractId}`);
  }

  return (
    <Section title="Contratar" className="border-brand">
      <p>
        Você contrata por <strong>{formatCents(version.priceCents)}</strong>, com prazo de{' '}
        {formatDays(version.leadTimeDays)}. O escopo e o valor ficam registrados e só mudam com a
        sua aprovação.
      </p>
      <div className="my-4 space-y-3">
        <Choice checked={access} onChange={(event) => setAccess(event.target.checked)}>
          Autorizo o acesso aos equipamentos e dados necessários para este serviço.
        </Choice>
        <Choice checked={backup} onChange={(event) => setBackup(event.target.checked)}>
          Sei que formatações e reparos podem apagar dados e que devo ter um backup antes.
        </Choice>
      </div>
      <Button onClick={accept} disabled={!access || !backup}>
        Aceitar e ir para o pagamento
      </Button>
    </Section>
  );
}

export function Negotiation({
  proposal,
  side,
  requestTitle,
  area,
  back,
}: {
  proposal: Proposal;
  side: 'CLIENT' | 'PROFESSIONAL';
  requestTitle: string;
  area: string;
  back: { href: string; label: string };
}) {
  const { state } = usePanel();
  const [countering, setCountering] = useState(false);
  const current = latestVersion(proposal);
  const active = isProposalActive(proposal);
  const myTurn = current.author !== side;
  const professional = state.professionals.find((item) => item.userId === proposal.professionalId);
  const professionalName = userName(state, proposal.professionalId);

  const close = () =>
    side === 'CLIENT'
      ? run((s, ctx) => declineProposal(s, ctx, proposal.id), 'Proposta recusada')
      : run((s, ctx) => withdrawProposal(s, ctx, proposal.id), 'Proposta retirada');

  return (
    <>
      <PageHeader
        title={side === 'CLIENT' ? `Proposta de ${professionalName}` : requestTitle}
        back={back}
        description={
          <>
            <Badge label={proposalLabels[proposal.status]} />
            <span>{side === 'CLIENT' ? requestTitle : area}</span>
          </>
        }
      />
      <div className="grid items-start gap-6 xl:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          <Section title="Termos atuais">
            <p className="font-display text-4xl font-bold">{formatCents(current.priceCents)}</p>
            <p className="mt-1 text-muted">Prazo de {formatDays(current.leadTimeDays)}</p>
            <p className="mt-4">{current.scope}</p>
            {active && (
              <div className="mt-5 border-t border-line pt-5">
                {!myTurn && (
                  <p className="mb-4 text-muted">
                    Estes são os seus termos. Aguardando a resposta{' '}
                    {side === 'CLIENT' ? 'do profissional' : 'do cliente'}.
                  </p>
                )}
                {countering ? (
                  <TermsForm
                    initial={current}
                    submitLabel="Enviar contraproposta"
                    onSubmit={(terms) => {
                      const done = run(
                        (s, ctx) => counterProposal(s, ctx, proposal.id, terms),
                        'Contraproposta enviada',
                      );
                      if (done) setCountering(false);
                      return false;
                    }}
                  />
                ) : (
                  <div className="flex flex-wrap gap-3">
                    {side === 'PROFESSIONAL' && myTurn && (
                      <Button
                        onClick={() =>
                          run(
                            (s, ctx) => agreeWithClientTerms(s, ctx, proposal.id),
                            'Você concordou. Agora o cliente confirma a contratação.',
                          )
                        }
                      >
                        Concordar com estes termos
                      </Button>
                    )}
                    <Button variant="secondary" onClick={() => setCountering(true)}>
                      {myTurn ? 'Fazer contraproposta' : 'Alterar meus termos'}
                    </Button>
                    <Button variant="danger" onClick={close}>
                      {side === 'CLIENT' ? 'Recusar proposta' : 'Retirar proposta'}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </Section>

          {side === 'CLIENT' && active && myTurn && !countering && (
            <AcceptForm proposal={proposal} />
          )}

          <Section title="Histórico de valores">
            <ol className="space-y-4">
              {proposal.versions.toReversed().map((version) => (
                <li key={version.number} className="border-l-2 border-line pl-4">
                  <p className="font-semibold">
                    {formatCents(version.priceCents)}, {formatDays(version.leadTimeDays)}
                  </p>
                  <p className="text-sm text-muted">
                    Versão {version.number}, por{' '}
                    {version.author === side
                      ? 'você'
                      : version.author === 'CLIENT'
                        ? 'cliente'
                        : professionalName}{' '}
                    em {formatDateTime(version.createdAt)}
                  </p>
                  <p className="mt-1">{version.scope}</p>
                </li>
              ))}
            </ol>
          </Section>
        </div>

        <div className="space-y-6">
          {side === 'CLIENT' && professional && (
            <Section title="Quem vai atender">
              <p className="font-semibold">{professional.headline}</p>
              <p className="mt-1">
                <Rating value={ratingOf(state, professional.userId)} />
              </p>
              <p className="mt-3">{professional.bio}</p>
              <p className="mt-3 text-muted">{professional.city}</p>
            </Section>
          )}
          {active || state.messages.some((item) => item.proposalId === proposal.id) ? (
            <Chat proposal={proposal} />
          ) : (
            <Notice tone="neutral">Esta negociação foi encerrada sem mensagens.</Notice>
          )}
        </div>
      </div>
    </>
  );
}

export function ClientNegotiation({ proposalId }: { proposalId: string }) {
  const { state, user } = usePanel();
  const proposal = state.proposals.find((item) => item.id === proposalId);
  const request = state.requests.find(
    (item) => item.id === proposal?.requestId && item.clientId === user.id,
  );
  if (!proposal || !request) return <Empty>Não encontramos esta proposta na sua conta.</Empty>;
  return (
    <Negotiation
      side="CLIENT"
      proposal={proposal}
      requestTitle={request.title}
      area={formatArea(request.address)}
      back={{ href: `/cliente/solicitacoes/detalhe?id=${request.id}`, label: 'a solicitação' }}
    />
  );
}
