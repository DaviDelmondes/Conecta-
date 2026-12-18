'use client';

import type { Role } from '@conectae/shared';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Suspense, useState, type ReactNode } from 'react';
import { DemoNote, Logo } from '@/components/brand';
import { Icon, type IconName } from '@/components/icons';
import { Avatar } from '@/components/panel/avatar';
import { ServiceSearch } from '@/components/panel/service-search';
import { UserMenu } from '@/components/panel/user-menu';
import { Button, ButtonLink } from '@/components/ui';
import { canSignIn, homeFor, signOut } from '@/lib/auth';
import { clientNotifications } from '@/lib/demo/client-queries';
import { resetDemo, signInAs, useDemo } from '@/lib/demo/store';
import type { User } from '@/lib/demo/model';
import { roleLabels } from '@/lib/labels';
import { helpLink, promoCard } from '@/mocks/client-panel';

interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  /** Mostra o contador de notificações. */
  counter?: boolean;
}

const navigation: Record<Role, NavItem[]> = {
  CLIENT: [
    { href: '/cliente', label: 'Início', icon: 'home' },
    { href: '/cliente/pedidos', label: 'Meus pedidos', icon: 'orders' },
    { href: '/cliente/pedidos/novo', label: 'Novo pedido', icon: 'plus' },
    { href: '/cliente/notificacoes', label: 'Notificações', icon: 'bell', counter: true },
    { href: '/cliente/conta', label: 'Minha conta', icon: 'user' },
  ],
  TECHNICIAN: [{ href: '/tecnico', label: 'Meus atendimentos', icon: 'list' }],
  ADMIN: [
    { href: '/admin', label: 'Visão geral', icon: 'home' },
    { href: '/admin/pedidos', label: 'Pedidos', icon: 'orders' },
    { href: '/admin/pagamentos', label: 'Pagamentos', icon: 'wallet' },
    { href: '/admin/clientes', label: 'Clientes', icon: 'users' },
    { href: '/admin/equipe', label: 'Técnicos', icon: 'user' },
    { href: '/admin/catalogo', label: 'Serviços', icon: 'tool' },
    { href: '/admin/reclamacoes', label: 'Reclamações', icon: 'alert' },
    { href: '/admin/auditoria', label: 'Auditoria', icon: 'shield' },
    { href: '/admin/relatorios', label: 'Relatórios', icon: 'chart' },
    { href: '/admin/configuracoes', label: 'Configurações', icon: 'settings' },
  ],
};

/** O item ativo é o de endereço mais longo que combina (Novo pedido não acende Meus pedidos). */
function activeHref(items: NavItem[], pathname: string) {
  return items
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}

function Sidebar({
  role,
  user,
  notifications,
  open,
  onClose,
}: {
  role: Role;
  user: User;
  notifications: number;
  open: boolean;
  onClose: () => void;
}) {
  // Na versão estática os endereços terminam com barra.
  const pathname = usePathname().replace(/(.)\/$/, '$1');
  const router = useRouter();
  const items = navigation[role];
  const current = activeHref(items, pathname);

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Fechar menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-brand-deep/50 lg:hidden"
        />
      )}
      <aside
        id="menu-painel"
        className={`theme-dark fixed inset-y-0 left-0 z-50 flex w-72 flex-col overflow-y-auto bg-[linear-gradient(180deg,#1e0b4d,#170838_60%,#12062c)] px-4 py-6 transition-[translate,visibility] duration-300 lg:sticky lg:top-0 lg:z-auto lg:h-svh lg:translate-x-0 ${
          open ? 'translate-x-0' : 'max-lg:invisible max-lg:-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-2">
          <Logo href={homeFor({ roles: [role] })} />
          <button
            type="button"
            onClick={onClose}
            className="grid size-10 place-items-center rounded-lg hover:bg-white/10 lg:hidden"
          >
            <Icon name="close" className="size-6" />
            <span className="sr-only">Fechar menu</span>
          </button>
        </div>
        <nav aria-label="Painel" className="mt-8 space-y-1">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              aria-current={item.href === current ? 'page' : undefined}
              className="group flex items-center gap-3 rounded-xl px-3.5 py-3 font-medium text-white/80 transition-colors hover:bg-white/8 hover:text-white aria-[current=page]:bg-brand-gradient aria-[current=page]:text-white aria-[current=page]:shadow-[0_8px_24px_-8px_rgb(124_58_237/0.8)]"
            >
              <Icon name={item.icon} className="size-5.5 shrink-0" />
              {item.label}
              {item.counter && notifications > 0 && (
                <span className="ml-auto grid min-w-6 place-items-center rounded-full bg-brand px-1.5 text-sm font-bold text-white group-aria-[current=page]:bg-white group-aria-[current=page]:text-brand">
                  {notifications}
                  <span className="sr-only"> pendentes</span>
                </span>
              )}
            </Link>
          ))}
        </nav>

        <div className="mt-auto space-y-4 pt-8">
          {role === 'CLIENT' && promoCard.enabled && (
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(160deg,rgb(124_58_237/0.35),rgb(30_11_77/0.4))] p-4">
              <Icon
                name="rocket"
                className="absolute -top-1 -right-1 size-16 text-fuchsia-300/40 motion-safe:animate-float"
              />
              <p className="font-display text-lg font-bold">{promoCard.title}</p>
              <p className="mt-1 text-sm text-white/75">{promoCard.text}</p>
              <Link
                href={promoCard.cta.href}
                className="bg-brand-gradient mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold"
              >
                {promoCard.cta.label} <Icon name="arrowRight" className="size-4" />
              </Link>
            </div>
          )}
          {role === 'CLIENT' && (
            <Link
              href={helpLink.href}
              className="flex items-center gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-white/8"
            >
              <Icon name="help" className="size-5.5 text-white/80" />
              <span className="leading-tight">
                <span className="block text-sm font-semibold">{helpLink.title}</span>
                <span className="block text-xs text-white/60">{helpLink.subtitle}</span>
              </span>
              <Icon name="chevronRight" className="ml-auto size-4 text-white/60" />
            </Link>
          )}
          <div className="flex items-center gap-3 border-t border-white/10 px-2 pt-4">
            <Avatar name={user.companyName ?? user.name} className="size-9 text-sm" />
            <span className="min-w-0 flex-1 truncate text-sm font-medium">
              {user.companyName ?? user.name}
            </span>
            <button
              type="button"
              onClick={() => {
                router.push('/entrar');
                signOut();
              }}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-white/75 transition-colors hover:bg-white/8 hover:text-white"
            >
              <Icon name="logout" className="size-5" /> Sair
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export function PanelShell({ role, children }: { role: Role; children: ReactNode }) {
  const { ready, user, state } = useDemo();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!ready) return <p className="p-8 text-muted">Carregando…</p>;

  const canEnter = (item: User) => item.roles.includes(role) && canSignIn(state, item);

  // Só a interface: a proteção de verdade fica na API, que recusa quem não tem o papel.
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

  const notifications = role === 'CLIENT' ? clientNotifications(state, user.id).length : 0;

  return (
    <>
      <DemoNote>
        <button type="button" onClick={resetDemo} className="font-semibold text-sun underline">
          Restaurar exemplos
        </button>
      </DemoNote>
      <div className="lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] lg:bg-[#12062c]">
        <Sidebar
          role={role}
          user={user}
          notifications={notifications}
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
        />
        <div
          className={`relative isolate min-h-svh min-w-0 overflow-x-clip ${
            role === 'ADMIN'
              ? 'theme-admin bg-[#0d0b1c]'
              : 'bg-[linear-gradient(160deg,#f3efff,#faf9ff_40%,#f1ebff)]'
          }`}
        >
          {/* Formas desfocadas do fundo: gradientes radiais, sem filtro de desfoque. */}
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <div className="absolute -top-40 right-[-10%] size-[42rem] rounded-full bg-[radial-gradient(closest-side,rgb(167_139_250/0.45),transparent)] motion-safe:animate-drift admin:bg-[radial-gradient(closest-side,rgb(124_58_237/0.22),transparent)]" />
            <div className="absolute top-[45%] -left-40 size-[34rem] rounded-full bg-[radial-gradient(closest-side,rgb(196_181_253/0.4),transparent)] admin:bg-[radial-gradient(closest-side,rgb(91_33_214/0.16),transparent)]" />
          </div>
          <header className="flex items-center gap-3 px-4 py-4 sm:px-8">
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="menu-painel"
              onClick={() => setMenuOpen(true)}
              className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface/80 shadow-card lg:hidden"
            >
              <Icon name="menu" className="size-6" />
              <span className="sr-only">Abrir menu</span>
            </button>
            {role === 'CLIENT' ? <ServiceSearch /> : <span className="flex-1" />}
            <div className="ml-auto flex items-center gap-2 sm:gap-4">
              {role === 'CLIENT' && (
                <Link
                  href="/cliente/notificacoes"
                  className="relative grid size-11 place-items-center rounded-full transition-colors hover:bg-white/70"
                >
                  <Icon name="bell" className="size-6" />
                  <span className="sr-only">Notificações ({notifications} pendentes)</span>
                  {notifications > 0 && (
                    <span
                      aria-hidden
                      className="absolute top-0.5 right-0.5 grid min-w-5 place-items-center rounded-full bg-[#e11d48] px-1 text-xs font-bold text-white ring-2 ring-white"
                    >
                      {notifications}
                    </span>
                  )}
                </Link>
              )}
              <UserMenu user={user} role={role} />
            </div>
          </header>
          <main className="px-4 pt-4 pb-24 sm:px-8">
            <Suspense>{children}</Suspense>
          </main>
        </div>
      </div>
    </>
  );
}
