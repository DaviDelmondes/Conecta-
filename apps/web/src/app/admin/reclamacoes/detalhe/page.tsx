'use client';

import { formatCents } from '@conectae/shared';
import { useState } from 'react';
import { z } from 'zod';
import { History, Reports } from '@/components/order-parts';
import { useQuery } from '@/lib/use-query';
import {
  Badge,
  Button,
  ButtonLink,
  Choice,
  Empty,
  Facts,
  FieldGroup,
  Input,
  PageHeader,
  Section,
  Textarea,
} from '@/components/ui';
import {
  currentSchedule,
  orderAmounts,
  resolveComplaint,
  startComplaintReview,
  type ComplaintOutcome,
} from '@/lib/demo/domain';
import { run, userName, usePanel } from '@/lib/demo/store';
import { complaintLabels, formatDateTime, orderLabels } from '@/lib/labels';
import { money, required, useForm } from '@/lib/use-form';

const outcomes: Record<ComplaintOutcome, string> = {
  REDO: 'Refazer ou completar o serviço',
  CLOSE: 'Encerrar sem reembolso',
  PARTIAL_REFUND: 'Reembolso parcial e encerramento',
  FULL_REFUND: 'Reembolso total e cancelamento',
  REJECT: 'Reclamação não procedente',
};

function DecisionForm({ complaintId, netCents }: { complaintId: string; netCents: number }) {
  const [outcome, setOutcome] = useState<ComplaintOutcome>('REDO');
  const { errors, formProps } = useForm(
    z.object({
      outcome: z.enum(['REDO', 'CLOSE', 'PARTIAL_REFUND', 'FULL_REFUND', 'REJECT']),
      refundCents: money.optional(),
      resolution: required('Explique a decisão.'),
    }),
    (data) =>
      run((s, ctx) => resolveComplaint(s, ctx, { complaintId, ...data }), 'Decisão registrada'),
  );
  return (
    <Section title="Decisão">
      <form {...formProps} className="space-y-5">
        <FieldGroup legend="O que fazer">
          {(Object.keys(outcomes) as ComplaintOutcome[]).map((value) => (
            <Choice
              key={value}
              type="radio"
              name="outcome"
              value={value}
              checked={outcome === value}
              onChange={() => setOutcome(value)}
            >
              {outcomes[value]}
            </Choice>
          ))}
        </FieldGroup>
        {outcome === 'PARTIAL_REFUND' && (
          <Input
            label="Valor a devolver (R$)"
            name="refundCents"
            inputMode="decimal"
            error={errors.refundCents}
            hint={`Menor que ${formatCents(netCents)}, o total pago.`}
          />
        )}
        {outcome === 'FULL_REFUND' && (
          <p>
            Serão devolvidos <strong>{formatCents(netCents)}</strong> ao cliente.
          </p>
        )}
        <Textarea
          label="Explicação"
          name="resolution"
          error={errors.resolution}
          hint="O cliente verá este texto."
        />
        <Button type="submit">Registrar decisão</Button>
      </form>
    </Section>
  );
}

export default function ComplaintPage() {
  const id = useQuery('id');
  const { state } = usePanel();
  const complaint = state.complaints.find((item) => item.id === id);
  const order = state.orders.find((item) => item.id === complaint?.orderId);
  if (!complaint || !order) return <Empty>Reclamação não encontrada.</Empty>;
  const amounts = orderAmounts(state, order);
  const technicianId = currentSchedule(order)?.technicianId;

  return (
    <>
      <PageHeader
        title={complaint.reason}
        back={{ href: '/admin/reclamacoes', label: 'reclamações' }}
        description={
          <>
            <Badge label={complaintLabels[complaint.status]} />
            <span>
              Aberta por {userName(state, order.clientId)} em {formatDateTime(complaint.createdAt)}
            </span>
          </>
        }
      >
        {complaint.status === 'OPEN' && (
          <Button
            onClick={() =>
              run((s, ctx) => startComplaintReview(s, ctx, complaint.id), 'Análise iniciada')
            }
          >
            Iniciar análise
          </Button>
        )}
      </PageHeader>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <Section title="Relato do cliente">
            <p>{complaint.description}</p>
          </Section>
          {complaint.status === 'UNDER_REVIEW' && (
            <DecisionForm complaintId={complaint.id} netCents={amounts.netCents} />
          )}
          {complaint.resolution && (
            <Section title="Decisão registrada">
              <p>{complaint.resolution}</p>
            </Section>
          )}
        </div>
        <div className="space-y-6">
          <Section title={`Pedido ${order.number}`}>
            <p className="mb-5 font-semibold">{order.title}</p>
            <Facts
              items={[
                ['Situação', <Badge key="status" label={orderLabels[order.status]} />],
                ['Técnico', technicianId ? userName(state, technicianId) : 'Não atribuído'],
                ['Pago pelo cliente', formatCents(amounts.paidCents)],
                ['Já devolvido', formatCents(amounts.refundedCents)],
              ]}
            />
            <ButtonLink
              href={`/admin/pedidos/detalhe?id=${order.id}`}
              variant="secondary"
              className="mt-5"
            >
              Abrir pedido
            </ButtonLink>
          </Section>
          <Reports reports={order.reports} />
          <History events={order.history} />
        </div>
      </div>
    </>
  );
}
