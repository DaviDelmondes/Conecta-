'use client';

import { formatCents } from '@conectae/shared';
import * as m from 'motion/react-m';
import Link from 'next/link';
import { Card } from '@/components/admin/parts';
import { fadeUp, sequence } from '@/components/motion';
import { Avatar } from '@/components/panel/avatar';
import { Badge, ButtonLink, Empty, PageHeader } from '@/components/ui';
import { clientDetail, displayName } from '@/lib/demo/admin-queries';
import { usePanel } from '@/lib/demo/store';
import {
  formatDate,
  formatDateAt,
  orderLabels,
  paymentLabels,
  paymentMethodLabels,
} from '@/lib/labels';
import { useQuery } from '@/lib/use-query';

export default function ClientDetailPage() {
  const { state } = usePanel();
  const detail = clientDetail(state, useQuery('id'));

  if (!detail) {
    return (
      <Empty action={<ButtonLink href="/admin/clientes">Ver clientes</ButtonLink>}>
        Cliente não encontrado.
      </Empty>
    );
  }
  const { user, orders, payments, spentCents } = detail;
  const facts: [string, string][] = [
    ['E-mail', user.email],
    ['Telefone', user.phone ?? 'Não informado'],
    ['Tipo de conta', user.personType === 'COMPANY' ? 'Empresa' : 'Pessoa física'],
    ['Cadastro', formatDate(user.createdAt)],
    ['Pedidos', String(orders.length)],
    ['Total gasto', formatCents(spentCents)],
  ];

  return (
    <m.div variants={sequence(0.08)} initial="hidden" animate="visible" className="space-y-6">
      <m.div variants={fadeUp}>
        <PageHeader
          title={displayName(user)}
          back={{ href: '/admin/clientes', label: 'clientes' }}
          description={user.companyName ? `Responsável: ${user.name}` : undefined}
        />
      </m.div>

      <m.div variants={fadeUp}>
        <Card className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <Avatar name={displayName(user)} className="size-16 text-xl" />
          <dl className="grid flex-1 gap-4 sm:grid-cols-3">
            {facts.map(([term, value]) => (
              <div key={term} className="min-w-0">
                <dt className="text-sm text-muted">{term}</dt>
                <dd className="truncate font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </m.div>

      <m.div variants={fadeUp} className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="text-xl font-semibold">Pedidos</h2>
          {orders.length === 0 ? (
            <p className="mt-4 text-muted">Nenhum pedido ainda.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {orders.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/admin/pedidos/detalhe?id=${order.id}`}
                    className="-mx-2 flex flex-wrap items-center justify-between gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-mist"
                  >
                    <span className="min-w-0">
                      <span className="block font-semibold">
                        #{order.number} · {order.title}
                      </span>
                      <span className="block text-sm text-muted">
                        {formatDateAt(order.createdAt)}
                      </span>
                    </span>
                    <Badge label={orderLabels[order.status]} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <h2 className="text-xl font-semibold">Pagamentos</h2>
          {payments.length === 0 ? (
            <p className="mt-4 text-muted">Nenhum pagamento ainda.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {payments.map(({ payment, order }) => (
                <li
                  key={payment.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <span>
                    <span className="block font-semibold tabular-nums">
                      {formatCents(payment.amountCents)}
                      {payment.refundedCents > 0 && (
                        <span className="font-normal text-muted">
                          {' '}
                          ({formatCents(payment.refundedCents)} devolvidos)
                        </span>
                      )}
                    </span>
                    <span className="block text-sm text-muted">
                      #{order.number} ·{' '}
                      {payment.method ? paymentMethodLabels[payment.method] : 'Sem método'} ·{' '}
                      {formatDateAt(payment.createdAt)}
                    </span>
                  </span>
                  <Badge label={paymentLabels[payment.status]} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </m.div>
    </m.div>
  );
}
