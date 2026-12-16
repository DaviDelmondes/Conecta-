'use client';

import type { Role } from '@conectae/shared';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Suspense, type ReactNode } from 'react';
import { DemoNote, Logo } from '@/components/brand';
import { Button, ButtonLink } from '@/components/ui';
import { isActiveMember } from '@/lib/demo/domain';
import { resetDemo, signInAs, signOut, useDemo } from '@/lib/demo/store';
import type { User } from '@/lib/demo/model';
import { roleLabels } from '@/lib/labels';

const navigation: Record<Role, [string, string][]> = {
  CLIENT: [
    ['/cliente', 'Início'],
    ['/cliente/pedidos', 'Meus pedidos'],
    ['/cliente/conta', 'Minha conta'],
  ],
  TECHNICIAN: [['/tecnico', 'Meus atendimentos']],
  ADMIN: [
    ['/admin', 'Visão geral'],
    ['/admin/pedidos', 'Pedidos'],
    ['/admin/catalogo', 'Catálogo e preços'],
    ['/admin/equipe', 'Equipe'],
    ['/admin/pagamentos', 'Pagamentos'],
    ['/admin/reclamacoes', 'Reclamações'],
    ['/admin/auditoria', 'Auditoria'],
  ],
};

const homes: Record<Role, string> = {
  CLIENT: '/cliente',
  TECHNICIAN: '/tecnico',
  ADMIN: '/admin',
};

export function PanelShell({ role, children }: { role: Role; children: ReactNode }) {
  const { ready, user, state } = useDemo();
  // Na versão estática os endereços terminam com barra.
  const pathname = usePathname().replace(/(.)\/$/, '$1');
  const router = useRouter();

  if (!ready) return <p className="p-8 text-muted">Carregando…</p>;

  const canEnter = (item: User) =>
    item.roles.includes(role) && (role === 'CLIENT' || isActiveMember(state, item.id));

  if (!user || !canEnter(user)) {
    const example = state.users.find(canEnter);
    return (
      <main className="mx-auto max-w-lg px-6 py-20">
        <Logo />
        <h1 className="mt-10 text-3xl font-bold">Entre para continuar</h1>
        <p className="mt-3 text-muted">
          Esta página é da área de {roleLabels[role].toLowerCase()}.
          {user && ` Agora você está como ${user.name}.`}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {example && (
            <Button onClick={() => signInAs(example.id)}>Continuar como {example.name}</Button>
          )}
          <ButtonLink href="/entrar" variant="secondary">
            Ver outros acessos
          </ButtonLink>
        </div>
      </main>
    );
  }

  const items = navigation[role];
  const home = homes[role];
  // Quem é da equipe pode ter mais de um papel: oferece a troca de área.
  const otherRoles = user.roles.filter((item) => item !== role);

  return (
    <>
      <DemoNote>
        <button type="button" onClick={resetDemo} className="font-semibold text-sun underline">
          Restaurar exemplos
        </button>
      </DemoNote>
      <div className="mx-auto max-w-7xl lg:grid lg:grid-cols-[15rem_1fr]">
        <aside className="border-line px-4 pt-5 lg:min-h-screen lg:border-r lg:px-5">
          <div className="flex items-center justify-between gap-4 lg:block">
            <Logo href={home} />
            <span className="text-sm font-medium text-muted lg:mt-1 lg:block">
              {roleLabels[role]}
            </span>
          </div>
          <nav
            aria-label="Painel"
            className="mt-5 flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible"
          >
            {items.map(([href, label]) => {
              const current = href === home ? pathname === home : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={current ? 'page' : undefined}
                  className="rounded-lg px-3 py-2.5 font-medium whitespace-nowrap hover:bg-mist aria-[current=page]:bg-brand aria-[current=page]:text-white"
                >
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center justify-between gap-3 border-t border-line py-3 lg:mt-6 lg:block">
            <p className="min-w-0 truncate font-medium">{user.companyName ?? user.name}</p>
            {otherRoles.map((item) => (
              <Link
                key={item}
                href={homes[item]}
                className="block py-1 font-medium text-brand hover:underline"
              >
                Ir para {roleLabels[item].toLowerCase()}
              </Link>
            ))}
            <button
              type="button"
              className="py-1 font-medium text-brand hover:underline"
              onClick={() => {
                router.push('/entrar');
                signOut();
              }}
            >
              Sair
            </button>
          </div>
        </aside>
        <main className="min-w-0 px-4 py-8 pb-24 sm:px-8">
          <Suspense>{children}</Suspense>
        </main>
      </div>
    </>
  );
}
