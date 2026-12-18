'use client';

import { formatCents } from '@conectae/shared';
import * as m from 'motion/react-m';
import Link from 'next/link';
import { useState } from 'react';
import { Pager, SearchField } from '@/components/admin/pager';
import { Card, PeriodFilter } from '@/components/admin/parts';
import { fadeUp, sequence } from '@/components/motion';
import { Avatar } from '@/components/panel/avatar';
import { Badge, Empty, PageHeader } from '@/components/ui';
import {
  displayName,
  paginate,
  paymentGroups,
  paymentRows,
  paymentTotals,
  type PaymentGroup,
  type PaymentRow,
  type Period,
} from '@/lib/demo/admin-queries';
import { usePanel } from '@/lib/demo/store';
import { formatDateAt, paymentLabels, paymentMethodLabels } from '@/lib/labels';
import { useQuery } from '@/lib/use-query';

const PAGE_SIZE = 10;

function Amount({ row }: { row: PaymentRow }) {
  return (
    <>
      <span className="font-semibold tabular-nums">{formatCents(row.payment.amountCents)}</span>
      {row.payment.refundedCents > 0 && (
        <span className="block text-sm text-muted">
          {formatCents(row.payment.refundedCents)} devolvidos
        </span>
      )}
    </>
  );
}

function Method({ row }: { row: PaymentRow }) {
  return (
    <>
      {row.payment.method ? paymentMethodLabels[row.payment.method] : '—'}
      {row.payment.gatewayReference && (
        <span className="block text-xs text-muted">Ref. {row.payment.gatewayReference}</span>
      )}
    </>
  );
}

export default function PaymentsPage() {
  const { state } = usePanel();
  const initial = useQuery('status');
  const [group, setGroup] = useState<PaymentGroup | null>(
    initial in paymentGroups ? (initial as PaymentGroup) : null,
  );
  const [period, setPeriod] = useState<Period | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const rows = paymentRows(state, { group, period, search, now: new Date() });
  const totals = paymentTotals(rows);
  const current = paginate(rows, page, PAGE_SIZE);
  // Qualquer filtro novo volta para a primeira página.
  const refilter =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPage(1);
    };

  return (
    <m.div variants={sequence(0.08)} initial="hidden" animate="visible">
      <m.div variants={fadeUp}>
        <PageHeader
          title="Pagamentos"
          description="Reembolsos são feitos no cancelamento do pedido ou na decisão de uma reclamação."
        />
      </m.div>

      <m.div variants={fadeUp} className="flex flex-wrap items-center gap-3">
        <SearchField
          value={search}
          onChange={refilter(setSearch)}
          label="Buscar pagamentos"
          placeholder="Cliente, nº do pedido ou referência"
        />
        <label className="flex items-center gap-2">
          <span className="sr-only">Situação</span>
          <select
            value={group ?? ''}
            onChange={(event) =>
              refilter(setGroup)((event.target.value || null) as PaymentGroup | null)
            }
            className="h-11 rounded-xl border border-line bg-surface px-3 font-medium"
          >
            <option value="">Todas as situações</option>
            {(Object.keys(paymentGroups) as PaymentGroup[]).map((key) => (
              <option key={key} value={key}>
                {paymentGroups[key].label}
              </option>
            ))}
          </select>
        </label>
        <PeriodFilter value={period} onChange={refilter(setPeriod)} allowAll />
      </m.div>

      <m.dl variants={fadeUp} className="mt-5 grid gap-4 sm:grid-cols-2">
        <Card>
          <dt className="text-muted">Total recebido</dt>
          <dd className="font-display text-3xl font-bold tabular-nums">
            {formatCents(totals.receivedCents)}
          </dd>
          <dd className="text-sm text-muted">Líquido de reembolsos, no filtro atual</dd>
        </Card>
        <Card>
          <dt className="text-muted">Total pendente</dt>
          <dd className="font-display text-3xl font-bold tabular-nums">
            {formatCents(totals.pendingCents)}
          </dd>
          <dd className="text-sm text-muted">Cobranças aguardando pagamento, no filtro atual</dd>
        </Card>
      </m.dl>

      <m.div variants={fadeUp} className="mt-6">
        {rows.length === 0 ? (
          <Empty>Nenhum pagamento com esses filtros.</Empty>
        ) : (
          <>
            {/* Tabela no computador, cards no celular. */}
            <div className="hidden overflow-x-auto rounded-card border border-line bg-surface/90 md:block">
              <table className="w-full text-left">
                <thead className="bg-mist text-sm text-muted">
                  <tr>
                    {['Cliente', 'Pedido', 'Valor', 'Método', 'Data', 'Situação'].map((title) => (
                      <th
                        key={title}
                        scope="col"
                        className="px-4 py-3 font-semibold whitespace-nowrap"
                      >
                        {title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {current.items.map((row) => (
                    <tr
                      key={row.payment.id}
                      className="transition-colors hover:bg-mist/60 [&>td]:px-4 [&>td]:py-3"
                    >
                      <td>
                        <span className="flex items-center gap-3">
                          <Avatar
                            name={row.client ? displayName(row.client) : '?'}
                            className="size-9 text-sm"
                          />
                          {row.client ? (
                            <Link
                              href={`/admin/clientes/detalhe?id=${row.client.id}`}
                              className="font-semibold hover:underline"
                            >
                              {displayName(row.client)}
                            </Link>
                          ) : (
                            'Conta removida'
                          )}
                        </span>
                      </td>
                      <td>
                        <Link
                          href={`/admin/pedidos/detalhe?id=${row.order.id}`}
                          className="font-semibold text-brand hover:underline"
                        >
                          #{row.order.number}
                        </Link>
                        {row.payment.kind === 'ADDITIONAL' && (
                          <span className="block text-sm text-muted">Complemento</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap">
                        <Amount row={row} />
                      </td>
                      <td>
                        <Method row={row} />
                      </td>
                      <td className="whitespace-nowrap">{formatDateAt(row.payment.createdAt)}</td>
                      <td>
                        <Badge label={paymentLabels[row.payment.status]} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="space-y-3 md:hidden">
              {current.items.map((row) => (
                <li
                  key={row.payment.id}
                  className="rounded-card border border-line bg-surface/90 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar
                        name={row.client ? displayName(row.client) : '?'}
                        className="size-10 text-sm"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">
                          {row.client ? displayName(row.client) : 'Conta removida'}
                        </p>
                        <Link
                          href={`/admin/pedidos/detalhe?id=${row.order.id}`}
                          className="text-sm font-semibold text-brand"
                        >
                          Pedido #{row.order.number}
                        </Link>
                      </div>
                    </div>
                    <Badge label={paymentLabels[row.payment.status]} />
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <dt className="text-muted">Valor</dt>
                      <dd>
                        <Amount row={row} />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Método</dt>
                      <dd>
                        <Method row={row} />
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-muted">Data</dt>
                      <dd>{formatDateAt(row.payment.createdAt)}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
            <Pager
              page={current.page}
              pages={current.pages}
              total={rows.length}
              onChange={setPage}
            />
          </>
        )}
      </m.div>
    </m.div>
  );
}
