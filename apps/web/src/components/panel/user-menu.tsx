'use client';

import type { Role } from '@conectae/shared';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/icons';
import { homeFor, signOut } from '@/lib/auth';
import type { User } from '@/lib/demo/model';
import { roleLabels } from '@/lib/labels';
import { Avatar } from './avatar';

export function UserMenu({ user, role }: { user: User; role: Role }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const name = user.companyName ?? user.name;

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === 'Escape'
          : !ref.current?.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const itemClass =
    'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left font-medium transition-colors hover:bg-mist';

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-3 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-mist"
      >
        <Avatar name={name} />
        <span className="hidden text-left leading-tight sm:block">
          <span className="block max-w-40 truncate font-semibold">{name}</span>
          <span className="block text-sm text-muted">{roleLabels[role]}</span>
        </span>
        <Icon
          name="chevronDown"
          className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`}
        />
        <span className="sr-only">Menu da conta</span>
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-2 w-60 rounded-2xl border border-line bg-surface p-2 shadow-card motion-safe:animate-[pop_150ms_ease-out]">
          <p className="px-3 py-2 text-sm text-muted">
            Conectado como <strong className="block truncate text-ink">{user.email}</strong>
          </p>
          {role === 'CLIENT' && (
            <Link href="/cliente/conta" className={itemClass} onClick={() => setOpen(false)}>
              <Icon name="user" className="size-5 text-brand" /> Minha conta
            </Link>
          )}
          {user.roles
            .filter((item) => item !== role)
            .map((item) => (
              <Link
                key={item}
                href={homeFor({ roles: [item] })}
                className={itemClass}
                onClick={() => setOpen(false)}
              >
                <Icon name="arrowRight" className="size-5 text-brand" /> Ir para{' '}
                {roleLabels[item].toLowerCase()}
              </Link>
            ))}
          <button
            type="button"
            className={itemClass}
            onClick={() => {
              router.push('/entrar');
              signOut();
            }}
          >
            <Icon name="logout" className="size-5 text-brand" /> Sair
          </button>
        </div>
      )}
    </div>
  );
}
