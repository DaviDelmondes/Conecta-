'use client';

import { formatCents } from '@conectae/shared';
import { useState } from 'react';
import { z } from 'zod';
import { History, PaymentList, PriceTable, Reports } from '@/components/order-parts';
import {
  Badge,
  Button,
  Choice,
  Empty,
  Facts,
  Notice,
  PageHeader,
  Section,
  Select,
  Textarea,
} from '@/components/ui';
import * as domain from '@/lib/demo/domain';
import type { Payment, PaymentMethod, Quote, ServiceOrder } from '@/lib/demo/model';
import { run, userName, usePanel } from '@/lib/demo/store';
import {
  complaintLabels,
  formatDateTime,
  formatVisit,
  modeLabels,
  orderLabels,
  quoteLabels,
} from '@/lib/labels';
import { required, useForm } from '@/lib/use-form';
import { useQuery } from '@/lib/use-query';

function QuoteAnswer({ quote }: { quote: Quote }) {
  const additional = quote.kind === 'ADDITIONAL';
  const answer = (approve: boolean, text: string) =>
    run((s, ctx) => domain.answerQuote(s, ctx, quote.id, approve), text);
  return (
    <Section title={additional ? 'Orçamento complementar' : 'Seu orçamento'}>
      <p className="mb-4 whitespace-pre-line">{quote.scope}</p>
      <PriceTable items={quote.items} totalCents={quote.totalCents} />
      <p className="mt-4 text-muted">
        {additional
          ? 'Se recusar, o atendimento segue só com o que já foi contratado.'
          : 'Se recusar, este pedido é encerrado e nada é cobrado.'}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={() => answer(true, 'Orçamento aprovado')}>Aprovar orçamento</Button>
        <Button variant="secondary" onClick={() => answer(false, 'Orçamento recusado')}>
          Recusar
        </Button>
      </div>
    </Section>
  );
}

function PaymentForm({ payment }: { payment: Payment }) {
  const [method, setMethod] = useState<PaymentMethod>('PIX');
  const pay = (outcome: 'APPROVED' | 'DECLINED', text: string) =>
    run((s, ctx) => domain.payOrder(s, ctx, { paymentId: payment.id, method, outcome }), text);
  return (
    <Section title={`Pagar ${formatCents(payment.amountCents)}`}>
      <FieldGroupInline method={method} onChange={setMethod} />
      <p className="my-4 text-muted">
        O pagamento real entra quando o provedor for escolhido. Por enquanto, simule o resultado.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => pay('APPROVED', 'Pagamento aprovado')}>
          Simular pagamento aprovado
        </Button>
        <Button
          variant="secondary"
          onClick={() => pay('DECLINED', 'Pagamento não aprovado. Você pode tentar de novo.')}
        >
          Simular recusa
        </Button>
      </div>
    </Section>
  );
}

function FieldGroupInline({
  method,
  onChange,
}: {
  method: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
}) {
  return (
    <fieldset className="grid gap-3 sm:grid-cols-2">
      <legend className="mb-1.5 font-medium">Forma de pagamento</legend>
      {(['PIX', 'CARD'] as const).map((value) => (
        <Choice
          key={value}
          type="radio"
          name="method"
          value={value}
          checked={method === value}
          onChange={() => onChange(value)}
        >
          {value === 'PIX' ? 'Pix' : 'Cartão'}
        </Choice>
      ))}
    </fieldset>
  );
}

function ReviewForm({ orderId }: { orderId: string }) {
  const { errors, formProps } = useForm(
    z.object({
      rating: z.string('Escolha uma nota.').min(1, 'Escolha uma nota.').transform(Number),
      comment: z.string().trim().max(1_000),
    }),
    (data) =>
      run((s, ctx) => domain.addReview(s, ctx, { orderId, ...data }), 'Obrigado pela avaliação'),
  );
  return (
    <Section title="Como foi o atendimento da Conectaê?">
      <form {...formProps} className="space-y-4">
        <Select label="Nota" name="rating" defaultValue="" error={errors.rating}>
          <option value="" disabled>
            Escolha de 1 a 5
          </option>
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </Select>
        <Textarea label="Comentário (opcional)" name="comment" error={errors.comment} />
        <Button type="submit">Enviar avaliação</Button>
      </form>
    </Section>
  );
}

const reasons = [
  'O problema voltou',
  'O serviço ficou incompleto',
  'Algo foi danificado',
  'Cobrança diferente do combinado',
  'Outro motivo',
];

function ComplaintForm({ orderId }: { orderId: string }) {
  const { errors, formProps } = useForm(
    z.object({
      reason: required('Escolha um motivo.'),
      complaintText: required('Conte o que aconteceu.'),
    }),
    ({ reason, complaintText }) =>
      run(
        (s, ctx) => domain.openComplaint(s, ctx, { orderId, reason, description: complaintText }),
        'Reclamação enviada',
      ),
  );
  return (
    <details className="rounded-xl border border-line p-5">
      <summary className="font-semibold">Tive um problema com este atendimento</summary>
      <form {...formProps} className="mt-4 space-y-4">
        <Select label="Motivo" name="reason" defaultValue="" error={errors.reason}>
          <option value="" disabled>
            Escolha um motivo
          </option>
          {reasons.map((reason) => (
            <option key={reason}>{reason}</option>
          ))}
        </Select>
        <Textarea label="O que aconteceu" name="complaintText" error={errors.complaintText} />
        <Button type="submit" variant="danger">
          Abrir reclamação
        </Button>
      </form>
    </details>
  );
}

function CancelOrder({ order }: { order: ServiceOrder }) {
  const { errors, formProps } = useForm(
    z.object({ cancelReason: required('Conte o motivo.', 500) }),
    ({ cancelReason }) =>
      run(
        (s, ctx) => domain.requestCancellation(s, ctx, order.id, cancelReason),
        'Pedido de cancelamento enviado',
      ),
  );
  if (domain.canClientCancel(order)) {
    return (
      <Button
        variant="danger"
        onClick={() =>
          window.confirm('Cancelar este pedido? Ele não poderá ser reaberto.') &&
          run((s, ctx) => domain.cancelOrder(s, ctx, order.id), 'Pedido cancelado')
        }
      >
        Cancelar pedido
      </Button>
    );
  }
  const paid = order.status === 'PAID' || order.status === 'SCHEDULED';
  if (!paid || order.cancellationRequest) return null;
  return (
    <details className="rounded-xl border border-line p-5">
      <summary className="font-semibold">Preciso cancelar</summary>
      <form {...formProps} className="mt-4 space-y-4">
        <Textarea
          label="Motivo"
          name="cancelReason"
          error={errors.cancelReason}
          hint="Nossa equipe analisa o pedido e o reembolso."
        />
        <Button type="submit" variant="danger">
          Pedir cancelamento
        </Button>
      </form>
    </details>
  );
}

const nextStep: Partial<Record<ServiceOrder['status'], string>> = {
  REQUESTED: 'Estamos analisando seu pedido. O orçamento aparece aqui.',
  PAID: 'Pagamento recebido. Agora vamos confirmar o horário e quem vai atender.',
  DISPUTED: 'Nossa equipe está analisando. A resposta aparece aqui.',
};

export default function OrderPage() {
  const id = useQuery('id');
  const { state, user } = usePanel();
  const order = state.orders.find((item) => item.id === id && item.clientId === user.id);
  if (!order) return <Empty>Pedido não encontrado.</Empty>;

  const quote = domain.pendingQuote(state, id);
  const payment = domain.pendingPayment(state, id);
  const schedule = domain.currentSchedule(order);
  const review = state.reviews.find((item) => item.orderId === id);
  const complaints = state.complaints.filter((item) => item.orderId === id);
  const payments = state.payments.filter((item) => item.orderId === id);
  const answered = state.quotes.filter((item) => item.orderId === id && item.status !== 'SENT');
  const hint = nextStep[order.status];

  return (
    <>
      <PageHeader
        title={order.title}
        back={{ href: '/cliente/pedidos', label: 'meus pedidos' }}
        description={
          <>
            <Badge label={orderLabels[order.status]} />
            <span>Pedido {order.number}</span>
          </>
        }
      />
      <div className="grid items-start gap-6 xl:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          {hint && <Notice tone="neutral">{hint}</Notice>}
          {order.cancellationRequest && order.status !== 'CANCELLED' && (
            <Notice>Cancelamento pedido. Nossa equipe vai responder em breve.</Notice>
          )}
          {quote && order.status !== 'DISPUTED' && <QuoteAnswer quote={quote} />}
          {payment && order.status !== 'DISPUTED' && <PaymentForm payment={payment} />}
          {schedule && order.status !== 'CANCELLED' && (
            <Section title="Atendimento">
              <Facts
                items={[
                  ['Quando', formatVisit(schedule.startsAt)],
                  ['Técnico Conectaê', userName(state, schedule.technicianId)],
                  ['Forma', modeLabels[order.mode]],
                ]}
              />
            </Section>
          )}
          <Reports reports={order.reports} />
          {order.status === 'AWAITING_CONFIRMATION' && (
            <Section title="Ficou tudo certo?">
              <p className="mb-4">Confira o relatório e teste antes de confirmar.</p>
              <Button
                onClick={() =>
                  run((s, ctx) => domain.confirmCompletion(s, ctx, id), 'Conclusão confirmada')
                }
              >
                Confirmar conclusão
              </Button>
            </Section>
          )}
          {order.status === 'COMPLETED' && !review && <ReviewForm orderId={id} />}
          {review && (
            <Section title="Sua avaliação">
              <p className="font-semibold">Nota {review.rating} de 5</p>
              {review.comment && <p className="mt-1">{review.comment}</p>}
            </Section>
          )}
          {complaints.map((item) => (
            <Section key={item.id} title="Reclamação">
              <p className="mb-2 flex flex-wrap items-center gap-3 font-semibold">
                {item.reason} <Badge label={complaintLabels[item.status]} />
              </p>
              <p>{item.description}</p>
              {item.resolution && (
                <p className="mt-3">
                  <strong>Resposta:</strong> {item.resolution}
                </p>
              )}
            </Section>
          ))}
          {domain.canComplain(order) && <ComplaintForm orderId={id} />}
          <CancelOrder order={order} />
        </div>
        <div className="space-y-6">
          {order.snapshot && (
            <Section title="O que foi contratado">
              <p className="mb-4">{order.snapshot.scope}</p>
              <PriceTable items={order.snapshot.items} totalCents={order.snapshot.totalCents} />
            </Section>
          )}
          {answered.map(
            (item) =>
              (item.kind === 'ADDITIONAL' || item.status === 'DECLINED') && (
                <Section
                  key={item.id}
                  title={item.kind === 'ADDITIONAL' ? 'Orçamento complementar' : 'Orçamento'}
                >
                  <p className="mb-4 flex flex-wrap items-center gap-3">
                    <Badge label={quoteLabels[item.status]} /> {item.scope}
                  </p>
                  <PriceTable items={item.items} totalCents={item.totalCents} />
                </Section>
              ),
          )}
          {payments.length > 0 && (
            <Section title="Pagamentos">
              <PaymentList payments={payments} />
            </Section>
          )}
          <Section title="Seu pedido">
            <p className="mb-4 whitespace-pre-line">{order.description}</p>
            <Facts
              items={[
                ['Horários sugeridos', order.preferredTimes],
                ['Endereço', order.address ? domain.formatAddress(order.address) : 'Remoto'],
                ['Fotos', order.photos.join(', ') || 'Nenhuma'],
                ['Acesso e aviso de backup', formatDateTime(order.authorization.accessGrantedAt)],
              ]}
            />
          </Section>
          <History events={order.history} />
        </div>
      </div>
    </>
  );
}
