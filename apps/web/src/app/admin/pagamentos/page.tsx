'use client';

import { formatCents, type PaymentStatus } from '@conectae/shared';
import { useState } from 'react';
import { Badge, Empty, PageHeader, Table } from '@/components/ui';
import { userName, usePanel } from '@/lib/demo/store';
import { contractLabels, formatDateTime, paymentLabels } from '@/lib/labels';

export default function PaymentsPage() {
  const { state } = usePanel();
  const [filter, setFilter] = useState('ALL');
  const rows = state.payments.flatMap((payment) => {
    const contract = state.contracts.find((item) => item.id === payment.contractId);
    return contract && (filter === 'ALL' || payment.status === filter)
      ? [{ payment, contract }]
      : [];
  });
  return (
    <>
      <PageHeader
        title="Pagamentos"
        description="Reembolsos são feitos na decisão de uma reclamação."
      >
        <label className="flex items-center gap-2">
          <span className="text-muted">Situação</span>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-lg border border-line bg-white px-3 py-2 font-medium"
          >
            <option value="ALL">Todas</option>
            {(Object.keys(paymentLabels) as PaymentStatus[]).map((status) => (
              <option key={status} value={status}>
                {paymentLabels[status].text}
              </option>
            ))}
          </select>
        </label>
      </PageHeader>
      {rows.length === 0 ? (
        <Empty>Nenhum pagamento nesta situação.</Empty>
      ) : (
        <Table
          head={['Serviço', 'Cliente e profissional', 'Valor', 'Pagamento', 'Contratação', 'Data']}
        >
          {rows.map(({ payment, contract }) => (
            <tr key={payment.id}>
              <td className="min-w-56 font-semibold">
                {state.requests.find((item) => item.id === contract.requestId)?.title}
                {payment.kind === 'EXTRA' && (
                  <span className="block font-normal text-muted">Valor adicional</span>
                )}
              </td>
              <td className="min-w-40">
                {userName(state, contract.clientId)}
                <span className="block text-muted">{userName(state, contract.professionalId)}</span>
              </td>
              <td className="whitespace-nowrap">
                {formatCents(payment.amountCents)}
                {payment.refundedCents > 0 && (
                  <span className="block text-sm text-muted">
                    {formatCents(payment.refundedCents)} devolvidos
                  </span>
                )}
              </td>
              <td>
                <Badge label={paymentLabels[payment.status]} />
              </td>
              <td>
                <Badge label={contractLabels[contract.status]} />
              </td>
              <td className="whitespace-nowrap">{formatDateTime(payment.createdAt)}</td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
