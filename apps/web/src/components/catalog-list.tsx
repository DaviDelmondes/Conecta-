'use client';

import { formatCents } from '@conectae/shared';
import Link from 'next/link';
import { useDemo } from '@/lib/demo/store';

export function CatalogList() {
  const { state } = useDemo();
  const rowClass = 'group flex items-start justify-between gap-6 border-t border-line py-5';
  const titleClass = 'block text-xl font-semibold group-hover:text-brand group-hover:underline';
  return (
    <ul className="mt-8 grid gap-x-12 lg:grid-cols-2">
      {state.catalog
        .filter((item) => item.active)
        .map((item) => (
          <li key={item.id}>
            <Link
              href={{ pathname: '/cliente/pedidos/novo', query: { servico: item.id } }}
              className={rowClass}
            >
              <span>
                <span className={titleClass}>{item.name}</span>
                <span className="mt-1 block text-muted">{item.description}</span>
              </span>
              <span className="font-display text-xl font-bold whitespace-nowrap">
                {formatCents(item.priceCents)}
              </span>
            </Link>
          </li>
        ))}
      <li>
        <Link href="/cliente/pedidos/novo?servico=diagnostico" className={rowClass}>
          <span>
            <span className={titleClass}>Outro problema</span>
            <span className="mt-1 block text-muted">
              Conte o que está acontecendo e receba um orçamento para aprovar.
            </span>
          </span>
          <span className="font-display text-xl font-bold whitespace-nowrap">Sob orçamento</span>
        </Link>
      </li>
    </ul>
  );
}
