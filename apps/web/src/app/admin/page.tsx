'use client';

import { formatCents } from '@conectae/shared';
import * as m from 'motion/react-m';
import Link from 'next/link';
import { useState } from 'react';
import {
  Card,
  formatRelative,
  PeriodFilter,
  periodLabel,
  StatCard,
} from '@/components/admin/parts';
import { RevenueChart } from '@/components/admin/revenue-chart';
import { Icon } from '@/components/icons';
import { fadeUp, sequence } from '@/components/motion';
import { Avatar } from '@/components/panel/avatar';
import { Badge, Empty } from '@/components/ui';
import {
  displayName,
  overview,
  paymentRows,
  revenueSeries,
  type Period,
} from '@/lib/demo/admin-queries';
import type { ServiceOrder } from '@/lib/demo/model';
import { userName, usePanel } from '@/lib/demo/store';
import { complaintLabels, orderLabels, paymentLabels } from '@/lib/labels';

function taskFor(order: ServiceOrder): string | null {
  if (order.status === 'CANCELLED') return null;
  if (order.cancellationRequest) return 'Responder pedido de cancelamento';
  if (order.status === 'REQUESTED') return 'Enviar orçamento';
  if (order.status === 'PAID') return 'Agendar e atribuir técnico';
  if (order.status === 'IN_PROGRESS' && order.extraNotices.some((item) => item.status === 'OPEN')) {
    return 'Avaliar aviso do técnico';
  }
  return null;
}

export default function AdminHome() {
  const { state } = usePanel();
  const [period, setPeriod] = useState<Period>(30);
  const now = new Date();
  const numbers = overview(state, period, now);
  const series = revenueSeries(state, period, now);
  const recent = paymentRows(state, { group: null, period, search: '', now }).slice(0, 5);

  const complaints = state.complaints.filter(
    (item) => item.status === 'OPEN' || item.status === 'UNDER_REVIEW',
  );
  const tasks = state.orders.flatMap((order) => {
    const title = taskFor(order);
    return title ? [{ order, title }] : [];
  });

  return (
    <m.div variants={sequence(0.08)} initial="hidden" animate="visible" className="space-y-6">
      <m.header variants={fadeUp} className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Visão geral</h1>
          <p className="mt-1 text-muted">
            Operação da Conectaê, {periodLabel(period).toLowerCase()}.
          </p>
        </div>
        <PeriodFilter value={period} onChange={(value) => value && setPeriod(value)} />
      </m.header>

      <m.ul variants={fadeUp} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <li>
          <StatCard
            icon="wallet"
            label="Faturamento"
            value={formatCents(numbers.revenueCents)}
            detail="Líquido de reembolsos"
            href="/admin/pagamentos?status=pago"
          />
        </li>
        <li>
          <StatCard
            icon="orders"
            label="Pedidos"
            value={String(numbers.orders)}
            detail="Criados no período"
            href="/admin/pedidos"
          />
        </li>
        <li>
          <StatCard
            icon="users"
            label="Clientes"
            value={String(numbers.clients)}
            detail={`${numbers.newClients} novos no período`}
            href="/admin/clientes"
          />
        </li>
        <li>
          <StatCard
            icon="clock"
            label="Pagamentos pendentes"
            value={String(numbers.pendingPayments)}
            detail={`${formatCents(numbers.pendingCents)} a receber`}
            href="/admin/pagamentos?status=pendente"
          />
        </li>
      </m.ul>

      <m.div variants={fadeUp} className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card>
          <h2 className="text-xl font-semibold">
            Receita{' '}
            <span className="text-base font-normal text-muted">— {periodLabel(period)}</span>
          </h2>
          <div className="mt-4">
            <RevenueChart data={series} weekly={period === 90} />
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold">Pagamentos recentes</h2>
            <Link
              href="/admin/pagamentos"
              className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
            >
              Ver todos <Icon name="chevronRight" className="size-4" />
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="mt-6 text-muted">Nenhum pagamento neste período.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {recent.map(({ payment, order, client }) => (
                <li key={payment.id} className="flex items-center gap-3 py-3.5">
                  <Avatar name={client ? displayName(client) : '?'} className="size-11" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">
                      {client ? displayName(client) : 'Conta removida'}
                    </p>
                    <p className="text-sm text-muted">
                      {formatRelative(payment.createdAt, now)} · #{order.number}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold tabular-nums">{formatCents(payment.amountCents)}</p>
                    <Badge label={paymentLabels[payment.status]} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </m.div>

      <m.section variants={fadeUp} aria-labelledby="pendencias">
        <h2 id="pendencias" className="mb-3 text-xl font-semibold">
          Para resolver agora
        </h2>
        {tasks.length + complaints.length === 0 ? (
          <Empty>Nada esperando a administração.</Empty>
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface/90">
            {complaints.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/admin/reclamacoes/detalhe?id=${item.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-mist"
                >
                  <span>
                    <span className="block font-semibold">Responder reclamação</span>
                    <span className="block text-muted">{item.reason}</span>
                  </span>
                  <Badge label={complaintLabels[item.status]} />
                </Link>
              </li>
            ))}
            {tasks.map(({ order, title }) => (
              <li key={order.id}>
                <Link
                  href={`/admin/pedidos/detalhe?id=${order.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-mist"
                >
                  <span>
                    <span className="block font-semibold">{title}</span>
                    <span className="block text-muted">
                      {order.title}, {userName(state, order.clientId)}
                    </span>
                  </span>
                  <Badge label={orderLabels[order.status]} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </m.section>
    </m.div>
  );
}
