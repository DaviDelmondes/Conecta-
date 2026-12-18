'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';
import { formatCents } from '@conectae/shared';
import { Icon } from '@/components/icons';
import { useDemo } from '@/lib/demo/store';

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** Busca no catálogo; cada resultado leva ao novo pedido com o serviço escolhido. */
export function ServiceSearch() {
  const { state } = useDemo();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const id = useId();
  const term = normalize(query.trim());

  const results = term
    ? [
        ...state.catalog
          .filter((item) => item.active)
          .filter((item) => normalize(`${item.name} ${item.description}`).includes(term))
          .map((item) => ({
            href: `/cliente/pedidos/novo?servico=${item.id}`,
            name: item.name,
            price: formatCents(item.priceCents),
          })),
        {
          href: '/cliente/pedidos/novo?servico=diagnostico',
          name: 'Outro problema',
          price: 'Sob orçamento',
        },
      ]
    : [];

  return (
    <form
      role="search"
      className="relative w-full max-w-xl"
      onSubmit={(event) => {
        event.preventDefault();
        if (results[0]) router.push(results[0].href);
      }}
    >
      <label htmlFor={id} className="sr-only">
        Buscar serviços
      </label>
      <Icon
        name="search"
        className="pointer-events-none absolute top-1/2 left-4 z-10 size-5 -translate-y-1/2 text-muted"
      />
      <input
        id={id}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => event.key === 'Escape' && setQuery('')}
        placeholder="Buscar serviços…"
        autoComplete="off"
        className="h-12 w-full rounded-2xl border border-white/70 bg-white/80 pr-4 pl-12 shadow-card backdrop-blur transition-colors placeholder:text-muted hover:border-brand/30"
      />
      <p role="status" className="sr-only">
        {term ? `${results.length} resultados` : ''}
      </p>
      {results.length > 0 && (
        <ul className="absolute inset-x-0 z-30 mt-2 overflow-hidden rounded-2xl border border-line bg-white p-2 shadow-card">
          {results.map((result) => (
            <li key={result.href}>
              <Link
                href={result.href}
                onClick={() => setQuery('')}
                className="flex items-center justify-between gap-4 rounded-lg px-3 py-2.5 transition-colors hover:bg-mist"
              >
                <span className="font-medium">{result.name}</span>
                <span className="text-sm whitespace-nowrap text-muted">{result.price}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
