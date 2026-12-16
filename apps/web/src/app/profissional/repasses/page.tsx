'use client';

import { formatCents, formatRate } from '@conectae/shared';
import Link from 'next/link';
import { Badge, Empty, PageHeader, Table } from '@/components/ui';
import { contractAmounts, viewRequestAsProfessional } from '@/lib/demo/domain';
import { usePanel } from '@/lib/demo/store';
import type { Label } from '@/lib/labels';

export default function PayoutsPage() {
  const { state, user } = usePanel();
  const rows = state.contracts
    .filter((item) => item.professionalId === user.id)
    .map((contract) => ({ contract, amounts: contractAmounts(state, contract) }))
    .filter(({ amounts }) => amounts.grossCents > 0);
  const total = (released: boolean) =>
    rows
      .filter(({ contract }) => (contract.status === 'COMPLETED') === released)
      .reduce((sum, { amounts }) => sum + amounts.professionalCents, 0);
  const labelOf = (status: string): Label => {
    if (status === 'COMPLETED') return { text: 'Liberado', tone: 'success' };
    if (status === 'DISPUTED') return { text: 'Retido', tone: 'danger' };
    if (status === 'CANCELLED') return { text: 'Cancelado', tone: 'neutral' };
    return { text: 'A liberar', tone: 'attention' };
  };

  return (
    <>
      <PageHeader
        title="Repasses"
        description="O valor é liberado pelo provedor de pagamento depois que o cliente confirma a conclusão."
      />
      {rows.length === 0 ? (
        <Empty>Seus repasses aparecem aqui depois do primeiro serviço pago.</Empty>
      ) : (
        <>
          <dl className="mb-8 flex flex-wrap gap-x-14 gap-y-5">
            {[['A liberar', total(false)] as const, ['Já liberado', total(true)] as const].map(
              ([label, cents]) => (
                <div key={label}>
                  <dt className="text-muted">{label}</dt>
                  <dd className="font-display text-3xl font-bold">{formatCents(cents)}</dd>
                </div>
              ),
            )}
          </dl>
          <Table head={['Serviço', 'Pago pelo cliente', 'Comissão', 'Seu repasse', 'Situação']}>
            {rows.map(({ contract, amounts }) => (
              <tr key={contract.id}>
                <td className="min-w-56">
                  <Link
                    href={`/profissional/contratacoes/detalhe?id=${contract.id}`}
                    className="font-semibold text-brand underline"
                  >
                    {viewRequestAsProfessional(state, user.id, contract.requestId)?.title}
                  </Link>
                </td>
                <td className="whitespace-nowrap">
                  {formatCents(amounts.netCents)}
                  {amounts.refundedCents > 0 && (
                    <span className="block text-sm text-muted">
                      já sem {formatCents(amounts.refundedCents)} devolvidos
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap">
                  {formatCents(amounts.commissionCents)} (
                  {formatRate(contract.snapshot.commissionBps)})
                </td>
                <td className="font-semibold whitespace-nowrap">
                  {formatCents(amounts.professionalCents)}
                </td>
                <td>
                  <Badge label={labelOf(contract.status)} />
                </td>
              </tr>
            ))}
          </Table>
        </>
      )}
    </>
  );
}
