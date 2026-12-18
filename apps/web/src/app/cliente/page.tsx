'use client';

import * as m from 'motion/react-m';
import Link from 'next/link';
import { Icon, type IconName } from '@/components/icons';
import { fadeUp, sequence } from '@/components/motion';
import { ServiceThumb, visualFor } from '@/components/service-visual';
import { Badge } from '@/components/ui';
import { clientSummary, recentOrders, type OrderFilter } from '@/lib/demo/client-queries';
import { usePanel } from '@/lib/demo/store';
import { formatDateAt, orderLabels } from '@/lib/labels';

interface StatCard {
  label: string;
  value: string;
  icon: IconName;
  tint: string;
  filter: OrderFilter;
}

function NewOrderButton() {
  return (
    <Link
      href="/cliente/pedidos/novo"
      className="bg-brand-gradient group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 font-semibold text-white shadow-[0_12px_28px_-10px_rgb(91_33_214/0.8)] transition-transform motion-safe:hover:-translate-y-0.5"
    >
      <Icon name="plus" className="size-5" />
      Fazer um novo pedido
      <Icon
        name="arrowRight"
        className="size-5 transition-transform motion-safe:group-hover:translate-x-1"
      />
    </Link>
  );
}

export default function ClientHome() {
  const { state, user } = usePanel();
  const summary = clientSummary(state, user.id);
  const orders = recentOrders(state, user.id);

  const cards: StatCard[] = [
    {
      label: 'Pedidos ativos',
      value: String(summary.active),
      icon: 'list',
      tint: 'bg-brand-soft text-brand',
      filter: 'ativos',
    },
    {
      label: 'Concluídos',
      value: String(summary.completed),
      icon: 'check',
      tint: 'bg-emerald-100 text-emerald-700',
      filter: 'concluidos',
    },
    {
      label: 'Em orçamento',
      value: String(summary.quoting),
      icon: 'wallet',
      tint: 'bg-orange-100 text-orange-700',
      filter: 'orcamento',
    },
    {
      label: 'Satisfação',
      // Sem avaliações, "0%" pareceria nota ruim.
      value: summary.satisfaction === null ? '—' : `${summary.satisfaction}%`,
      icon: 'star',
      tint: 'bg-fuchsia-100 text-fuchsia-700',
      filter: 'concluidos',
    },
  ];

  return (
    <m.div variants={sequence(0.08)} initial="hidden" animate="visible" className="space-y-8">
      <m.header variants={fadeUp} className="flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-4 sm:gap-5">
          <span
            aria-hidden
            className="bg-brand-gradient grid size-16 shrink-0 place-items-center rounded-full text-white shadow-[0_12px_28px_-10px_rgb(91_33_214/0.8)] sm:size-20"
          >
            <Icon name="user" className="size-8 sm:size-10" />
          </span>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Olá, {user.name.split(' ')[0]}
            </h1>
            <p className="mt-1 text-lg text-muted">Acompanhe seus atendimentos</p>
          </div>
        </div>
        <NewOrderButton />
      </m.header>

      <m.ul variants={fadeUp} className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {cards.map((card) => (
          <li key={card.label}>
            <Link
              href={`/cliente/pedidos?filtro=${card.filter}`}
              className="group flex h-full items-center gap-3 rounded-card border border-white bg-white/75 p-4 shadow-card backdrop-blur transition-[translate,box-shadow] motion-safe:hover:-translate-y-1 hover:shadow-float sm:gap-4 sm:p-5"
            >
              <span
                aria-hidden
                className={`grid size-12 shrink-0 place-items-center rounded-2xl sm:size-14 ${card.tint}`}
              >
                <Icon name={card.icon} className="size-6 sm:size-7" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-2xl font-extrabold sm:text-3xl">
                  {card.value}
                </span>
                <span className="block text-sm text-muted sm:text-base">{card.label}</span>
              </span>
              <Icon
                name="chevronRight"
                className="hidden size-5 shrink-0 text-muted transition-transform group-hover:text-brand motion-safe:group-hover:translate-x-1 sm:block"
              />
            </Link>
          </li>
        ))}
      </m.ul>

      <m.section
        variants={fadeUp}
        aria-labelledby="andamento"
        className="rounded-card border border-white bg-white/80 p-4 shadow-card backdrop-blur sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="grid size-12 place-items-center rounded-full bg-brand-soft text-brand"
            >
              <Icon name="clock" className="size-6" />
            </span>
            <div>
              <h2 id="andamento" className="text-xl font-bold sm:text-2xl">
                Pedidos em andamento
              </h2>
              <p className="text-muted">Acompanhe o status dos seus pedidos</p>
            </div>
          </div>
          {orders.length > 0 && (
            <Link
              href="/cliente/pedidos"
              className="inline-flex items-center gap-2 rounded-xl bg-mist px-4 py-2.5 font-semibold transition-colors hover:bg-brand-soft"
            >
              Ver todos os pedidos <Icon name="arrowRight" className="size-4" />
            </Link>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-brand/25 bg-mist/70 px-6 py-12 text-center">
            <Icon name="orders" className="mx-auto size-12 text-brand" />
            <p className="mt-4 text-lg font-semibold">Você ainda não fez nenhum pedido</p>
            <p className="mx-auto mt-1 max-w-md text-muted">
              Escolha um serviço do catálogo, com preço fixo, ou conte o problema para receber um
              orçamento.
            </p>
            <div className="mt-6">
              <NewOrderButton />
            </div>
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {orders.map((order) => (
              <li
                key={order.id}
                className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 p-3 transition-colors hover:bg-mist/60 sm:flex sm:p-4"
              >
                <ServiceThumb visual={visualFor(state.catalog, order)} />
                <div className="min-w-0 sm:flex-1">
                  <p className="font-semibold sm:truncate sm:text-lg">{order.title}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted">
                    <Icon name="calendar" className="size-4 text-brand" />
                    Pedido #{order.number}
                    <span aria-hidden>•</span>
                    {formatDateAt(order.createdAt)}
                  </p>
                </div>
                <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 sm:contents">
                  <Badge label={orderLabels[order.status]} />
                  <Link
                    href={`/cliente/pedidos/detalhe?id=${order.id}`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-brand/40 px-4 font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
                  >
                    Ver detalhes <Icon name="arrowRight" className="size-4" />
                    <span className="sr-only">do pedido {order.number}</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </m.section>
    </m.div>
  );
}
