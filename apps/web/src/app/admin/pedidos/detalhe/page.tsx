'use client';

import { formatCents, parseCents, sumCents } from '@conectae/shared';
import { useState } from 'react';
import { z } from 'zod';
import { History, PaymentList, PriceTable, Reports } from '@/components/order-parts';
import {
  Badge,
  Button,
  Empty,
  Facts,
  Input,
  Notice,
  PageHeader,
  Section,
  Select,
  Textarea,
} from '@/components/ui';
import * as domain from '@/lib/demo/domain';
import type { LineItem, ServiceOrder } from '@/lib/demo/model';
import { run, userName, usePanel } from '@/lib/demo/store';
import { formatDateTime, formatVisit, modeLabels, orderLabels, quoteLabels } from '@/lib/labels';
import { money, required, useForm } from '@/lib/use-form';
import { useQuery } from '@/lib/use-query';

function QuoteForm({ order }: { order: ServiceOrder }) {
  const [items, setItems] = useState<LineItem[]>([]);
  const itemForm = useForm(
    z.object({ itemName: required('Dê um nome ao item.', 120), itemPrice: money }),
    ({ itemName, itemPrice }) => {
      setItems((list) => [...list, { name: itemName, priceCents: itemPrice }]);
      return true;
    },
  );
  const quoteForm = useForm(
    z.object({ scope: required('Descreva o que está incluído.') }),
    ({ scope }) => {
      const sent = run(
        (s, ctx) => domain.sendQuote(s, ctx, { orderId: order.id, items, scope }),
        'Orçamento enviado ao cliente',
      );
      if (sent) setItems([]);
      return sent;
    },
  );
  return (
    <Section title={order.status === 'IN_PROGRESS' ? 'Orçamento complementar' : 'Montar orçamento'}>
      {items.length > 0 && (
        <div className="mb-5">
          <PriceTable items={items} totalCents={sumCents(items)} />
          <button
            type="button"
            onClick={() => setItems((list) => list.slice(0, -1))}
            className="mt-2 font-medium text-brand hover:underline"
          >
            Remover último item
          </button>
        </div>
      )}
      <form {...itemForm.formProps} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <Input label="Item" name="itemName" error={itemForm.errors.itemName} />
          <Input
            label="Valor (R$)"
            name="itemPrice"
            inputMode="decimal"
            error={itemForm.errors.itemPrice}
          />
        </div>
        <Button type="submit" variant="secondary">
          Adicionar item
        </Button>
      </form>
      <form {...quoteForm.formProps} className="mt-5 space-y-4 border-t border-line pt-5">
        <Textarea
          label="O que está incluído"
          name="scope"
          error={quoteForm.errors.scope}
          hint="O cliente lê este texto antes de aprovar. Diga também o que não está incluído."
        />
        <Button type="submit" disabled={items.length === 0}>
          Enviar orçamento
        </Button>
      </form>
    </Section>
  );
}

function ScheduleForm({ order }: { order: ServiceOrder }) {
  const { state } = usePanel();
  const current = domain.currentSchedule(order);
  const technicians = state.users.filter(
    (item) => item.roles.includes('TECHNICIAN') && domain.isActiveMember(state, item.id),
  );
  const { errors, formProps } = useForm(
    z.object({
      technicianId: required('Escolha um técnico.'),
      // O horário digitado é sempre o de São Paulo.
      startsAt: required('Informe data e horário.').transform((value) =>
        new Date(`${value}:00-03:00`).toISOString(),
      ),
    }),
    (data) =>
      run(
        (s, ctx) => domain.scheduleOrder(s, ctx, { orderId: order.id, ...data }),
        'Agendamento confirmado',
      ),
  );
  return (
    <Section title={current ? 'Alterar agendamento' : 'Agendar e atribuir técnico'}>
      <p className="mb-4">
        <span className="text-muted">O cliente sugeriu:</span> {order.preferredTimes}
      </p>
      <form {...formProps} className="space-y-4">
        <Select
          label="Técnico"
          name="technicianId"
          defaultValue={current?.technicianId ?? ''}
          error={errors.technicianId}
        >
          <option value="" disabled>
            Escolha um técnico
          </option>
          {technicians.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </Select>
        <Input
          label="Data e horário"
          name="startsAt"
          type="datetime-local"
          error={errors.startsAt}
        />
        <Button type="submit">Confirmar agendamento</Button>
      </form>
    </Section>
  );
}

function CancelForm({ order, paidCents }: { order: ServiceOrder; paidCents: number }) {
  const { errors, formProps } = useForm(
    z.object({
      cancelReason: required('Informe o motivo.', 500),
      // Zero é permitido: o valor a devolver é decisão do admin.
      refund: z
        .string()
        .default('0')
        .transform((value, ctx) => {
          const cents = parseCents(value);
          if (cents !== null) return cents;
          ctx.addIssue({ code: 'custom', message: 'Informe um valor como 250, 250,00 ou 0.' });
          return z.NEVER;
        }),
    }),
    ({ cancelReason, refund }) =>
      run(
        (s, ctx) =>
          domain.cancelOrderAsAdmin(s, ctx, {
            orderId: order.id,
            refundCents: refund,
            reason: cancelReason,
          }),
        'Pedido cancelado',
      ),
  );
  return (
    <details
      className="rounded-xl border border-line p-5"
      open={order.cancellationRequest ? true : undefined}
    >
      <summary className="font-semibold">Cancelar pedido</summary>
      <form {...formProps} className="mt-4 space-y-4">
        {paidCents > 0 && (
          <Input
            label="Valor a devolver (R$)"
            name="refund"
            inputMode="decimal"
            error={errors.refund}
            hint={`O cliente pagou ${formatCents(paidCents)}. A política de reembolso ainda não foi definida.`}
          />
        )}
        <Textarea
          label="Motivo"
          name="cancelReason"
          rows={2}
          error={errors.cancelReason}
          hint="Fica registrado na auditoria."
        />
        <Button type="submit" variant="danger">
          Cancelar pedido
        </Button>
      </form>
    </details>
  );
}

export default function AdminOrderPage() {
  const id = useQuery('id');
  const { state } = usePanel();
  const order = state.orders.find((item) => item.id === id);
  if (!order) return <Empty>Pedido não encontrado.</Empty>;

  const { status } = order;
  const amounts = domain.orderAmounts(state, order);
  const schedule = domain.currentSchedule(order);
  const quotes = state.quotes.filter((item) => item.orderId === id);
  const payments = state.payments.filter((item) => item.orderId === id);
  const review = state.reviews.find((item) => item.orderId === id);
  const complaint = state.complaints.find((item) => item.orderId === id);
  const waiting = domain.pendingQuote(state, id) ?? domain.pendingPayment(state, id);
  const openNotice = order.extraNotices.find((item) => item.status === 'OPEN');
  const canQuote =
    !waiting &&
    (status === 'IN_PROGRESS' || (order.kind === 'DIAGNOSIS' && status === 'REQUESTED'));
  const canSchedule = status === 'PAID' || status === 'SCHEDULED' || status === 'IN_PROGRESS';
  const canCancel = domain.canClientCancel(order) || status === 'PAID' || status === 'SCHEDULED';

  return (
    <>
      <PageHeader
        title={order.title}
        back={{ href: '/admin/pedidos', label: 'pedidos' }}
        description={
          <>
            <Badge label={orderLabels[status]} />
            <span>
              Pedido {order.number}, {userName(state, order.clientId)}
            </span>
          </>
        }
      />
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          {order.cancellationRequest && canCancel && (
            <Notice>
              <p className="font-semibold">O cliente pediu o cancelamento</p>
              <p>{order.cancellationRequest.reason}</p>
            </Notice>
          )}
          {openNotice && status === 'IN_PROGRESS' && (
            <Notice>
              <p className="font-semibold">Aviso do técnico</p>
              <p className="mb-3">{openNotice.text}</p>
              <Button
                variant="secondary"
                onClick={() =>
                  run(
                    (s, ctx) => domain.dismissExtra(s, ctx, id, openNotice.id),
                    'Aviso dispensado',
                  )
                }
              >
                Seguir sem complemento
              </Button>
            </Notice>
          )}
          {status === 'PAID' && <ScheduleForm order={order} />}
          {canQuote && <QuoteForm order={order} />}
          {schedule && (
            <Section title="Agendamento atual">
              <Facts
                items={[
                  ['Quando', formatVisit(schedule.startsAt)],
                  ['Técnico', userName(state, schedule.technicianId)],
                ]}
              />
            </Section>
          )}
          {canSchedule && status !== 'PAID' && <ScheduleForm order={order} />}
          <Reports reports={order.reports} />
          {review && (
            <Section title="Avaliação do cliente">
              <p className="font-semibold">Nota {review.rating} de 5</p>
              {review.comment && <p className="mt-1">{review.comment}</p>}
            </Section>
          )}
          {canCancel && <CancelForm order={order} paidCents={amounts.netCents} />}
        </div>
        <div className="space-y-6">
          {complaint && (
            <Notice tone="danger">
              Há uma reclamação neste pedido. Decida em Reclamações: {complaint.reason}
            </Notice>
          )}
          <Section title="Pedido do cliente">
            <p className="mb-4 whitespace-pre-line">{order.description}</p>
            <Facts
              items={[
                ['Forma', modeLabels[order.mode]],
                ['Endereço', order.address ? domain.formatAddress(order.address) : 'Não se aplica'],
                ['Horários sugeridos', order.preferredTimes],
                ['Fotos', order.photos.join(', ') || 'Nenhuma'],
                ['Acesso autorizado', formatDateTime(order.authorization.accessGrantedAt)],
                ['Aviso de backup', formatDateTime(order.authorization.backupNoticeAcceptedAt)],
              ]}
            />
          </Section>
          {order.snapshot && (
            <Section title="Preço aceito pelo cliente">
              <p className="mb-4">{order.snapshot.scope}</p>
              <PriceTable items={order.snapshot.items} totalCents={order.snapshot.totalCents} />
            </Section>
          )}
          {quotes.length > 0 && (
            <Section title="Orçamentos">
              <ul className="space-y-5">
                {quotes.map((quote) => (
                  <li key={quote.id}>
                    <p className="mb-2 flex flex-wrap items-center gap-3">
                      <strong>
                        {quote.kind === 'ADDITIONAL' ? 'Complementar' : 'Inicial'},{' '}
                        {formatCents(quote.totalCents)}
                      </strong>
                      <Badge label={quoteLabels[quote.status]} />
                    </p>
                    <p className="text-muted">{quote.scope}</p>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {payments.length > 0 && (
            <Section title="Pagamentos">
              <PaymentList payments={payments} />
            </Section>
          )}
          <History events={order.history} />
        </div>
      </div>
    </>
  );
}
