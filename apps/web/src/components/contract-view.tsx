'use client';

import { formatCents, formatRate } from '@conectae/shared';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { z } from 'zod';
import {
  Badge,
  Button,
  Choice,
  Empty,
  Facts,
  Input,
  List,
  ListRow,
  Notice,
  PageHeader,
  Section,
  Select,
  Textarea,
} from '@/components/ui';
import {
  addReview,
  answerExtra,
  cancelContract,
  confirmCompletion,
  contractAmounts,
  finishWork,
  formatAddress,
  isContractActive,
  openComplaint,
  payContract,
  requestExtra,
  startWork,
  viewRequestAsProfessional,
} from '@/lib/demo/domain';
import { run, userName, usePanel } from '@/lib/demo/store';
import type { Contract } from '@/lib/demo/types';
import {
  complaintLabels,
  contractLabels,
  formatDateTime,
  formatDays,
  paymentLabels,
} from '@/lib/labels';
import { money, required, useForm } from '@/lib/use-form';

type Side = 'CLIENT' | 'PROFESSIONAL';

export function ContractList({ side }: { side: Side }) {
  const { state, user } = usePanel();
  const base = side === 'CLIENT' ? '/cliente' : '/profissional';
  const contracts = state.contracts.filter(
    (item) => (side === 'CLIENT' ? item.clientId : item.professionalId) === user.id,
  );
  return (
    <>
      <PageHeader title="Contratações" />
      {contracts.length === 0 ? (
        <Empty>
          {side === 'CLIENT'
            ? 'Quando você aceitar uma proposta, o serviço aparece aqui.'
            : 'Quando um cliente aceitar sua proposta, o serviço aparece aqui.'}
        </Empty>
      ) : (
        <List>
          {contracts.map((contract) => (
            <ListRow
              key={contract.id}
              href={`${base}/contratacoes/${contract.id}`}
              title={state.requests.find((item) => item.id === contract.requestId)?.title ?? ''}
              meta={`Com ${userName(state, side === 'CLIENT' ? contract.professionalId : contract.clientId)}`}
              aside={
                <>
                  <strong>{formatCents(contractAmounts(state, contract).totalCents)}</strong>
                  <Badge label={contractLabels[contract.status]} />
                </>
              }
            />
          ))}
        </List>
      )}
    </>
  );
}

function Payments({ contract, side }: { contract: Contract; side: Side }) {
  const { state } = usePanel();
  const payments = state.payments.filter((item) => item.contractId === contract.id);
  const amounts = contractAmounts(state, contract);
  const payable = (kind: 'INITIAL' | 'EXTRA') =>
    side === 'CLIENT' &&
    (kind === 'INITIAL' ? contract.status === 'AWAITING_PAYMENT' : isContractActive(contract));
  return (
    <Section title="Pagamentos">
      <ul className="space-y-4">
        {payments.map((payment) => (
          <li key={payment.id} className="border-b border-line pb-4">
            <p className="flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong>{formatCents(payment.amountCents)}</strong>{' '}
                <span className="text-muted">
                  {payment.kind === 'INITIAL' ? 'valor contratado' : 'valor adicional'}
                </span>
              </span>
              <Badge label={paymentLabels[payment.status]} />
            </p>
            {payment.refundedCents > 0 && (
              <p className="mt-1 text-muted">
                {formatCents(payment.refundedCents)} devolvidos ao cliente
              </p>
            )}
            {payment.status === 'PENDING' && payable(payment.kind) && (
              <div className="mt-3 space-y-3">
                <p className="text-muted">
                  O meio de pagamento entra quando o provedor for escolhido. Por enquanto, simule o
                  resultado.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button
                    onClick={() =>
                      run(
                        (s, ctx) => payContract(s, ctx, payment.id, 'APPROVED'),
                        'Pagamento aprovado',
                      )
                    }
                  >
                    Simular pagamento aprovado
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      run(
                        (s, ctx) => payContract(s, ctx, payment.id, 'DECLINED'),
                        'Pagamento recusado. Você pode tentar de novo.',
                      )
                    }
                  >
                    Simular recusa
                  </Button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-4">
        {side === 'CLIENT' ? (
          <p className="text-muted">
            O profissional só recebe depois que você confirma a conclusão do serviço.
          </p>
        ) : (
          <Facts
            items={[
              [
                `Comissão Conectaê (${formatRate(contract.snapshot.commissionBps)})`,
                formatCents(amounts.commissionCents),
              ],
              ['Seu repasse', formatCents(amounts.professionalCents)],
              [
                'Situação do repasse',
                contract.status === 'COMPLETED' ? 'Liberado' : 'Após a confirmação do cliente',
              ],
            ]}
          />
        )}
      </div>
    </Section>
  );
}

function Extras({ contract, side }: { contract: Contract; side: Side }) {
  const { errors, formProps } = useForm(
    z.object({ extraCents: money, reason: required('Explique o motivo.', 500) }),
    (data) =>
      run(
        (s, ctx) => requestExtra(s, ctx, { contractId: contract.id, ...data }),
        'Pedido enviado ao cliente',
      ),
  );
  const pending = contract.priceChanges.some((item) => item.status === 'PENDING');
  const canRequest =
    side === 'PROFESSIONAL' &&
    !pending &&
    (contract.status === 'PAID' || contract.status === 'IN_PROGRESS');
  if (contract.priceChanges.length === 0 && !canRequest) return null;

  const labels = {
    PENDING: { text: 'Aguardando o cliente', tone: 'attention' },
    APPROVED: { text: 'Aprovado', tone: 'success' },
    REJECTED: { text: 'Recusado', tone: 'neutral' },
  } as const;

  return (
    <Section title="Valores adicionais">
      <ul className="space-y-4">
        {contract.priceChanges.map((change) => (
          <li key={change.id}>
            <p className="flex flex-wrap items-center gap-3">
              <strong>{formatCents(change.extraCents)}</strong>
              <Badge label={labels[change.status]} />
            </p>
            <p className="mt-1">{change.reason}</p>
            {side === 'CLIENT' && change.status === 'PENDING' && isContractActive(contract) && (
              <div className="mt-3 flex flex-wrap gap-3">
                {[true, false].map((approve) => (
                  <Button
                    key={String(approve)}
                    variant={approve ? 'primary' : 'secondary'}
                    onClick={() =>
                      run(
                        (s, ctx) =>
                          answerExtra(s, ctx, {
                            contractId: contract.id,
                            changeId: change.id,
                            approve,
                          }),
                        approve ? 'Valor aprovado. Falta o pagamento.' : 'Valor recusado',
                      )
                    }
                  >
                    {approve ? `Aprovar ${formatCents(change.extraCents)}` : 'Recusar'}
                  </Button>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
      {canRequest && (
        <details className={contract.priceChanges.length > 0 ? 'mt-5' : ''}>
          <summary className="font-semibold text-brand">Pedir valor adicional</summary>
          <form {...formProps} className="mt-4 space-y-4">
            <Input
              label="Valor adicional (R$)"
              name="extraCents"
              inputMode="decimal"
              error={errors.extraCents}
            />
            <Textarea
              label="Motivo"
              name="reason"
              rows={3}
              error={errors.reason}
              hint="O cliente precisa aprovar antes de qualquer cobrança."
            />
            <Button type="submit">Enviar para aprovação</Button>
          </form>
        </details>
      )}
    </Section>
  );
}

function ReviewSection({ contract, side }: { contract: Contract; side: Side }) {
  const { state, user } = usePanel();
  const { errors, formProps } = useForm(
    z.object({
      rating: z.coerce.number('Escolha uma nota.').int().min(1).max(5),
      comment: z.string().trim().max(1_000),
    }),
    (data) =>
      run((s, ctx) => addReview(s, ctx, { contractId: contract.id, ...data }), 'Avaliação enviada'),
  );
  const reviews = state.reviews.filter((item) => item.contractId === contract.id);
  const done = reviews.some((item) => item.authorId === user.id);
  return (
    <Section title="Avaliações">
      {reviews.map((review) => (
        <div key={review.id} className="mb-4">
          <p className="font-semibold">
            {review.authorId === user.id ? 'Você' : userName(state, review.authorId)} deu nota{' '}
            {review.rating} de 5
          </p>
          {review.comment && <p className="mt-1">{review.comment}</p>}
        </div>
      ))}
      {!done && (
        <form {...formProps} className="space-y-4">
          <fieldset>
            <legend className="mb-1.5 font-medium">
              {side === 'CLIENT' ? 'Como foi o atendimento?' : 'Como foi atender este cliente?'}
            </legend>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <Choice key={value} type="radio" name="rating" value={value}>
                  {value}
                </Choice>
              ))}
            </div>
            {errors.rating && (
              <p className="mt-1.5 text-sm font-medium text-danger">{errors.rating}</p>
            )}
          </fieldset>
          <Textarea
            label="Comentário (opcional)"
            name="comment"
            rows={3}
            hint="Depois de enviada, a avaliação não pode ser alterada por quem a recebeu."
          />
          <Button type="submit">Enviar avaliação</Button>
        </form>
      )}
    </Section>
  );
}

function ComplaintForm({ contractId }: { contractId: string }) {
  const { errors, formProps } = useForm(
    z.object({
      reason: required('Escolha o motivo.'),
      description: required('Conte o que aconteceu.'),
    }),
    (data) =>
      run(
        (s, ctx) => openComplaint(s, ctx, { contractId, ...data }),
        'Reclamação aberta. Nossa equipe vai analisar.',
      ),
  );
  return (
    <details className="rounded-xl border border-line p-5">
      <summary className="font-semibold">Tive um problema com este serviço</summary>
      <form {...formProps} className="mt-4 space-y-4">
        <Select label="Motivo" name="reason" defaultValue="" error={errors.reason}>
          <option value="" disabled>
            Escolha uma opção
          </option>
          <option>O profissional não compareceu</option>
          <option>O serviço não foi feito como combinado</option>
          <option>O problema voltou</option>
          <option>Perda de dados ou dano ao equipamento</option>
          <option>Outro motivo</option>
        </Select>
        <Textarea label="O que aconteceu" name="description" error={errors.description} />
        <Button type="submit" variant="danger">
          Abrir reclamação
        </Button>
      </form>
    </details>
  );
}

/** A próxima ação de cada lado, conforme a situação. */
function NextStep({ contract, side }: { contract: Contract; side: Side }) {
  const { id, status } = contract;
  const [cancelling, setCancelling] = useState(false);

  if (status === 'AWAITING_PAYMENT') {
    return (
      <Notice>
        <p>
          {side === 'CLIENT'
            ? 'Pague para liberar o início do serviço. Até lá, o profissional não vê seu endereço completo.'
            : 'Aguardando o pagamento do cliente. Comece só depois que ele for aprovado.'}
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          {cancelling ? (
            <>
              <Button
                variant="danger"
                onClick={() => run((s, ctx) => cancelContract(s, ctx, id), 'Contratação cancelada')}
              >
                Confirmar cancelamento
              </Button>
              <Button variant="secondary" onClick={() => setCancelling(false)}>
                Manter contratação
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={() => setCancelling(true)}>
              Cancelar contratação
            </Button>
          )}
        </div>
      </Notice>
    );
  }
  if (side === 'PROFESSIONAL' && status === 'PAID') {
    return (
      <Notice>
        <p className="mb-3">Pagamento aprovado. Registre quando começar o atendimento.</p>
        <Button onClick={() => run((s, ctx) => startWork(s, ctx, id), 'Serviço iniciado')}>
          Iniciar serviço
        </Button>
      </Notice>
    );
  }
  if (side === 'PROFESSIONAL' && status === 'IN_PROGRESS') {
    return (
      <Notice>
        <p className="mb-3">Terminou? O cliente confere e confirma para liberar o seu repasse.</p>
        <Button
          onClick={() => run((s, ctx) => finishWork(s, ctx, id), 'Entrega enviada ao cliente')}
        >
          Marcar como entregue
        </Button>
      </Notice>
    );
  }
  if (side === 'CLIENT' && status === 'AWAITING_CONFIRMATION') {
    return (
      <Notice>
        <p className="mb-3">
          O profissional informou que terminou. Confira tudo antes: a confirmação libera o pagamento
          a ele.
        </p>
        <Button onClick={() => run((s, ctx) => confirmCompletion(s, ctx, id), 'Serviço concluído')}>
          Confirmar conclusão
        </Button>
      </Notice>
    );
  }
  if (status === 'DISPUTED') {
    return (
      <Notice tone="danger">
        Há uma reclamação em análise. O repasse fica retido até a decisão da Conectaê.
      </Notice>
    );
  }
  return null;
}

export function ContractDetail({ side }: { side: Side }) {
  const { id } = useParams<{ id: string }>();
  const { state, user } = usePanel();
  const contract = state.contracts.find(
    (item) =>
      item.id === id && (side === 'CLIENT' ? item.clientId : item.professionalId) === user.id,
  );
  if (!contract) return <Empty>Não encontramos esta contratação na sua conta.</Empty>;

  const { snapshot } = contract;
  const complaint = state.complaints.find((item) => item.contractId === contract.id);
  const amounts = contractAmounts(state, contract);
  const other = side === 'CLIENT' ? contract.professionalId : contract.clientId;
  const base = side === 'CLIENT' ? '/cliente' : '/profissional';

  let title: string;
  let place: string;
  if (side === 'CLIENT') {
    const request = state.requests.find((item) => item.id === contract.requestId);
    title = request?.title ?? '';
    place = !request || request.mode === 'REMOTE' ? 'Remoto' : formatAddress(request.address);
  } else {
    const view = viewRequestAsProfessional(state, user.id, contract.requestId);
    title = view?.title ?? '';
    place =
      !view || view.mode === 'REMOTE'
        ? 'Remoto'
        : (view.fullAddress ?? `${view.area} (endereço completo após o pagamento)`);
  }

  return (
    <>
      <PageHeader
        title={title}
        back={{ href: `${base}/contratacoes`, label: 'contratações' }}
        description={
          <>
            <Badge label={contractLabels[contract.status]} />
            <span>Com {userName(state, other)}</span>
          </>
        }
      />
      <div className="grid items-start gap-6 xl:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          <NextStep contract={contract} side={side} />
          <Extras contract={contract} side={side} />
          {contract.status === 'COMPLETED' && <ReviewSection contract={contract} side={side} />}
          <Section title="O que foi combinado">
            <p className="mb-5">{snapshot.scope}</p>
            <Facts
              items={[
                ['Valor contratado', formatCents(snapshot.priceCents)],
                ...(amounts.totalCents !== snapshot.priceCents
                  ? ([['Total com adicionais', formatCents(amounts.totalCents)]] as [
                      string,
                      string,
                    ][])
                  : []),
                ['Prazo', formatDays(snapshot.leadTimeDays)],
                ['Local', place],
                ['Aceito em', formatDateTime(snapshot.acceptedAt)],
                [
                  'Acesso e aviso de backup',
                  `Autorizados em ${formatDateTime(contract.accessAuthorization.grantedAt)}`,
                ],
              ]}
            />
          </Section>
        </div>
        <div className="space-y-6">
          <Payments contract={contract} side={side} />
          <Section title="Andamento">
            <ol className="space-y-3">
              {contract.events.map((event, index) => (
                <li key={index} className="border-l-2 border-brand pl-4">
                  <p>{event.text}</p>
                  <p className="text-sm text-muted">{formatDateTime(event.at)}</p>
                </li>
              ))}
            </ol>
          </Section>
          {complaint && (
            <Section title="Reclamação">
              <p className="flex flex-wrap items-center gap-2">
                <strong>{complaint.reason}</strong>
                <Badge label={complaintLabels[complaint.status]} />
              </p>
              <p className="mt-2">{complaint.description}</p>
              {complaint.resolution && (
                <p className="mt-3 border-t border-line pt-3">Decisão: {complaint.resolution}</p>
              )}
            </Section>
          )}
          {side === 'CLIENT' && isContractActive(contract) && (
            <ComplaintForm contractId={contract.id} />
          )}
        </div>
      </div>
    </>
  );
}
