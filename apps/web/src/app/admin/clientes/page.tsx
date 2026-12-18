'use client';

import { formatCents } from '@conectae/shared';
import * as m from 'motion/react-m';
import Link from 'next/link';
import { useState } from 'react';
import { Pager, SearchField } from '@/components/admin/pager';
import { Icon } from '@/components/icons';
import { fadeUp, sequence } from '@/components/motion';
import { Avatar } from '@/components/panel/avatar';
import { Empty, PageHeader } from '@/components/ui';
import { clientRows, displayName, paginate } from '@/lib/demo/admin-queries';
import { usePanel } from '@/lib/demo/store';
import { formatDate } from '@/lib/labels';

const PAGE_SIZE = 10;
const href = (id: string) => `/admin/clientes/detalhe?id=${id}`;

export default function ClientsPage() {
  const { state } = usePanel();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const rows = clientRows(state, search);
  const current = paginate(rows, page, PAGE_SIZE);

  return (
    <m.div variants={sequence(0.08)} initial="hidden" animate="visible">
      <m.div variants={fadeUp}>
        <PageHeader title="Clientes" description="Pessoas e empresas com conta na Conectaê." />
      </m.div>
      <m.div variants={fadeUp}>
        <SearchField
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          label="Buscar clientes"
          placeholder="Nome, empresa, e-mail ou telefone"
        />
      </m.div>

      <m.div variants={fadeUp} className="mt-6">
        {rows.length === 0 ? (
          <Empty>Nenhum cliente encontrado.</Empty>
        ) : (
          <>
            <div className="hidden overflow-x-auto rounded-card border border-line bg-surface/90 md:block">
              <table className="w-full text-left">
                <thead className="bg-mist text-sm text-muted">
                  <tr>
                    {['Nome', 'E-mail', 'Telefone', 'Pedidos', 'Total gasto', 'Cadastro'].map(
                      (title) => (
                        <th
                          key={title}
                          scope="col"
                          className="px-4 py-3 font-semibold whitespace-nowrap"
                        >
                          {title}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {current.items.map(({ user, orders, spentCents }) => (
                    // A linha inteira abre o detalhe: o link do nome se estende sobre ela.
                    <tr
                      key={user.id}
                      className="relative transition-colors hover:bg-mist/60 [&>td]:px-4 [&>td]:py-3"
                    >
                      <td>
                        <span className="flex items-center gap-3">
                          <Avatar name={displayName(user)} className="size-9 text-sm" />
                          <span>
                            <Link
                              href={href(user.id)}
                              className="font-semibold after:absolute after:inset-0 hover:underline"
                            >
                              {displayName(user)}
                            </Link>
                            {user.companyName && (
                              <span className="block text-sm text-muted">{user.name}</span>
                            )}
                          </span>
                        </span>
                      </td>
                      <td>{user.email}</td>
                      <td className="whitespace-nowrap">{user.phone ?? '—'}</td>
                      <td className="tabular-nums">{orders}</td>
                      <td className="whitespace-nowrap tabular-nums">{formatCents(spentCents)}</td>
                      <td className="whitespace-nowrap">{formatDate(user.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="space-y-3 md:hidden">
              {current.items.map(({ user, orders, spentCents }) => (
                <li key={user.id}>
                  <Link
                    href={href(user.id)}
                    className="block rounded-card border border-line bg-surface/90 p-4 transition-colors hover:border-brand/50"
                  >
                    <span className="flex items-center gap-3">
                      <Avatar name={displayName(user)} className="size-10 text-sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{displayName(user)}</span>
                        <span className="block truncate text-sm text-muted">{user.email}</span>
                      </span>
                      <Icon name="chevronRight" className="size-5 text-muted" />
                    </span>
                    <span className="mt-3 grid grid-cols-3 gap-2 text-sm">
                      <span>
                        <span className="block text-muted">Pedidos</span>
                        {orders}
                      </span>
                      <span>
                        <span className="block text-muted">Total gasto</span>
                        {formatCents(spentCents)}
                      </span>
                      <span>
                        <span className="block text-muted">Cadastro</span>
                        {formatDate(user.createdAt)}
                      </span>
                    </span>
                  </Link>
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
