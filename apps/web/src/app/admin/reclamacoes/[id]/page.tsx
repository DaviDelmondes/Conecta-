'use client';

import { formatCents } from '@conectae/shared';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { z } from 'zod';
import {
  Badge,
  Button,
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
  contractAmounts,
  resolveComplaint,
  startComplaintReview,
  type ComplaintOutcome,
} from '@/lib/demo/domain';
import { run, userName, usePanel } from '@/lib/demo/store';
import { complaintLabels, contractLabels, formatDateTime } from '@/lib/labels';
import { money, required, useForm } from '@/lib/use-form';

const outcomes: Record<ComplaintOutcome, string> = {
  RESUME: 'Profissional refaz ou completa o serviço',
  PARTIAL_REFUND: 'Reembolso parcial e encerramento',
  FULL_REFUND: 'Reembolso total e cancelamento',
  REJECT: 'Reclamação não procedente, serviço continua',
};

function DecisionForm({ complaintId, netCents }: { complaintId: string; netCents: number }) {
  const [outcome, setOutcome] = useState<ComplaintOutcome>('RESUME');
  const { errors, formProps } = useForm(
    z.object({
      outcome: z.enum(['RESUME', 'PARTIAL_REFUND', 'FULL_REFUND', 'REJECT']),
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
          hint="Cliente e profissional verão este texto."
        />
        <Button type="submit">Registrar decisão</Button>
      </form>
    </Section>
  );
}

export default function ComplaintPage() {
  const { id } = useParams<{ id: string }>();
  const { state } = usePanel();
  const complaint = state.complaints.find((item) => item.id === id);
  const contract = state.contracts.find((item) => item.id === complaint?.contractId);
  if (!complaint || !contract) return <Empty>Reclamação não encontrada.</Empty>;
  const amounts = contractAmounts(state, contract);
  const messages = state.messages.filter((item) => item.proposalId === contract.proposalId);

  return (
    <>
      <PageHeader
        title={complaint.reason}
        back={{ href: '/admin/reclamacoes', label: 'reclamações' }}
        description={
          <>
            <Badge label={complaintLabels[complaint.status]} />
            <span>
              Aberta por {userName(state, complaint.authorId)} em{' '}
              {formatDateTime(complaint.createdAt)}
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
          <Section title="Contratação">
            <p className="mb-5">{contract.snapshot.scope}</p>
            <Facts
              items={[
                ['Situação', <Badge key="status" label={contractLabels[contract.status]} />],
                ['Profissional', userName(state, contract.professionalId)],
                ['Pago pelo cliente', formatCents(amounts.grossCents)],
                ['Já devolvido', formatCents(amounts.refundedCents)],
              ]}
            />
          </Section>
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
          {messages.length > 0 && (
            <Section title="Conversa da negociação">
              <ul className="space-y-3">
                {messages.map((message) => (
                  <li key={message.id}>
                    <p className="text-sm text-muted">
                      {userName(state, message.authorId)}, {formatDateTime(message.createdAt)}
                    </p>
                    <p>{message.text}</p>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>
      </div>
    </>
  );
}
