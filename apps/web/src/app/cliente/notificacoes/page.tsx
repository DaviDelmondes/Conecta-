'use client';

import Link from 'next/link';
import { Icon } from '@/components/icons';
import { Empty, PageHeader } from '@/components/ui';
import { clientNotifications } from '@/lib/demo/client-queries';
import { usePanel } from '@/lib/demo/store';
import { formatDateAt } from '@/lib/labels';

export default function NotificationsPage() {
  const { state, user } = usePanel();
  const notifications = clientNotifications(state, user.id);
  return (
    <>
      <PageHeader
        title="Notificações"
        description="O que depende de você para o atendimento continuar."
      />
      {notifications.length === 0 ? (
        <Empty>Nada pendente. Orçamentos, pagamentos e confirmações aparecem aqui.</Empty>
      ) : (
        <ul className="space-y-3">
          {notifications.map((item) => (
            <li key={item.orderId}>
              <Link
                href={`/cliente/pedidos/detalhe?id=${item.orderId}`}
                className="group flex items-center gap-4 rounded-card border border-white bg-white/80 p-4 shadow-card transition-[translate] motion-safe:hover:-translate-y-0.5"
              >
                <span
                  aria-hidden
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft text-brand"
                >
                  <Icon name="bell" className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{item.title}</span>
                  <span className="block text-muted">{item.detail}</span>
                </span>
                <span className="hidden text-sm text-muted sm:block">{formatDateAt(item.at)}</span>
                <Icon name="chevronRight" className="size-5 text-muted group-hover:text-brand" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
