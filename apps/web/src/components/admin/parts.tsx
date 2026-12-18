import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/components/icons';
import type { Period } from '@/lib/demo/admin-queries';
import { periods } from '@/lib/demo/admin-queries';

/** Cartão escuro padrão do admin. */
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-card border border-line bg-surface/90 p-5 shadow-card sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

export function StatCard({
  icon,
  label,
  value,
  detail,
  href,
}: {
  icon: IconName;
  label: string;
  value: string;
  detail?: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex h-full items-center gap-4 rounded-card border border-line bg-surface/90 p-5 shadow-card transition-[translate,border-color] hover:border-brand/50 motion-safe:hover:-translate-y-1"
    >
      <span
        aria-hidden
        className="bg-brand-gradient grid size-13 shrink-0 place-items-center rounded-2xl text-white shadow-[0_10px_24px_-10px_rgb(124_58_237/0.9)]"
      >
        <Icon name={icon} className="size-6" />
      </span>
      <span className="min-w-0">
        <span className="block text-muted">{label}</span>
        <span className="block font-display text-xl font-bold tabular-nums sm:text-2xl">
          {value}
        </span>
        {detail && <span className="block text-sm text-muted">{detail}</span>}
      </span>
    </Link>
  );
}

export const periodLabel = (period: Period) => `Últimos ${period} dias`;

/** Filtro de período: escopa tudo o que está abaixo dele na página. */
export function PeriodFilter({
  value,
  onChange,
  allowAll = false,
}: {
  value: Period | null;
  onChange: (period: Period | null) => void;
  allowAll?: boolean;
}) {
  const options: (Period | null)[] = allowAll ? [null, ...periods] : periods;
  return (
    <div
      role="group"
      aria-label="Período"
      className="inline-flex rounded-xl border border-line bg-surface p-1"
    >
      {options.map((option) => (
        <button
          key={option ?? 'todos'}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className="rounded-lg px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-muted transition-colors hover:text-ink aria-pressed:bg-brand aria-pressed:text-on-brand"
        >
          {option === null ? 'Tudo' : `${option} dias`}
        </button>
      ))}
    </div>
  );
}

const timeZone = 'America/Sao_Paulo';
const dayKey = (date: Date) => date.toLocaleDateString('en-CA', { timeZone });
const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone });
const date = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone,
});

/** "Hoje, 10:42", "Ontem, 18:33" ou "12/12/2026, 09:00". */
export function formatRelative(iso: string, now = new Date()) {
  const value = new Date(iso);
  const day = dayKey(value);
  const prefix =
    day === dayKey(now)
      ? 'Hoje'
      : day === dayKey(new Date(now.getTime() - 86_400_000))
        ? 'Ontem'
        : date.format(value);
  return `${prefix}, ${time.format(value)}`;
}
