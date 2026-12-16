'use client';

import { formatCents, type PaymentStatus } from '@conectae/shared';
import Link from 'next/link';
import { useState } from 'react';
import { Badge, Empty, PageHeader, Table } from '@/components/ui';
import { userName, usePanel } from '@/lib/demo/store';
import { formatDateTime, orderLabels, paymentLabels } from '@/lib/labels';

export default function PaymentsPage() {
  const { state } = usePanel();
  const [filter, setFilter] = useState('ALL');
  const rows = state.payments.flatMap((payment) => {
    const order = state.orders.find((item) => item.id === payment.orderId);
    return order && (filter === 'ALL' || payment.status === filter) ? [{ payment, order }] : [];
  });
  return (
    <>
      <PageHeader
        title="Pagamentos"
        description="Reembolsos são feitos no cancelamento do pedido ou na decisão de uma reclamação."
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
        <Table head={['Pedido', 'Cliente', 'Valor', 'Pagamento', 'Situação do pedido', 'Data']}>
          {rows.map(({ payment, order }) => (
            <tr key={payment.id}>
              <td className="min-w-56 font-semibold">
                <Link href={`/admin/pedidos/detalhe?id=${order.id}`} className="hover:underline">
                  {order.number}, {order.title}
                </Link>
                {payment.kind === 'ADDITIONAL' && (
                  <span className="block font-normal text-muted">Complemento</span>
                )}
              </td>
              <td className="min-w-40">{userName(state, order.clientId)}</td>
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
                <Badge label={orderLabels[order.status]} />
              </td>
              <td className="whitespace-nowrap">{formatDateTime(payment.createdAt)}</td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
