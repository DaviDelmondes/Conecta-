import { formatCents } from '@conectae/shared';
import { Badge, Section } from '@/components/ui';
import type { LineItem, Payment, ServiceOrder } from '@/lib/demo/model';
import { formatDateTime, paymentLabels } from '@/lib/labels';

/** Partes do pedido usadas em mais de um painel. */

export function PriceTable({
  items,
  totalCents,
}: {
  items: readonly LineItem[];
  totalCents: number;
}) {
  return (
    <dl className="space-y-2">
      {items.map((item, index) => (
        <div key={index} className="flex justify-between gap-4">
          <dt>{item.name}</dt>
          <dd className="whitespace-nowrap">{formatCents(item.priceCents)}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4 border-t border-line pt-2 text-lg font-bold">
        <dt>Total</dt>
        <dd className="whitespace-nowrap">{formatCents(totalCents)}</dd>
      </div>
    </dl>
  );
}

export function PaymentList({ payments }: { payments: Payment[] }) {
  return (
    <ul className="space-y-4">
      {payments.map((payment) => (
        <li key={payment.id}>
          <p className="flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>{formatCents(payment.amountCents)}</strong>{' '}
              <span className="text-muted">
                {payment.kind === 'ADDITIONAL' && 'complemento, '}
                {formatDateTime(payment.createdAt)}
              </span>
            </span>
            <Badge label={paymentLabels[payment.status]} />
          </p>
          {payment.refundedCents > 0 && (
            <p className="text-muted">{formatCents(payment.refundedCents)} devolvidos</p>
          )}
        </li>
      ))}
    </ul>
  );
}

export function Reports({ reports }: { reports: ServiceOrder['reports'] }) {
  if (reports.length === 0) return null;
  return (
    <Section title="Relatório do atendimento">
      <ul className="space-y-6">
        {reports.map((report) => (
          <li key={report.createdAt} className="space-y-3">
            <p className="text-sm text-muted">{formatDateTime(report.createdAt)}</p>
            <p className="whitespace-pre-line">{report.summary}</p>
            {report.recommendations && (
              <p className="whitespace-pre-line">
                <strong>Recomendações:</strong> {report.recommendations}
              </p>
            )}
            {report.photos.length > 0 && (
              <p className="text-muted">Fotos: {report.photos.join(', ')}</p>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function History({ events }: { events: ServiceOrder['history'] }) {
  return (
    <Section title="Andamento">
      <ol className="space-y-3">
        {events.map((event, index) => (
          <li key={index} className="border-l-2 border-brand pl-4">
            <p>{event.text}</p>
            <p className="text-sm text-muted">{formatDateTime(event.at)}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
