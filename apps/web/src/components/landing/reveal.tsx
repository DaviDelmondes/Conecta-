'use client';

import * as m from 'motion/react-m';
import type { ReactNode } from 'react';
import { fadeUp, sequence } from '@/components/motion';

/** Entra com fade e leve subida ao aparecer na tela; os filhos com `fadeUp` vêm em sequência. */
export const inView = {
  initial: 'hidden',
  whileInView: 'visible',
  viewport: { once: true, amount: 0.2 },
} as const;

export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <m.div variants={sequence(0.1, 0)} {...inView} className={className}>
      {children}
    </m.div>
  );
}

export function Item({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <m.div variants={fadeUp} className={className}>
      {children}
    </m.div>
  );
}

export function SectionHeading({
  title,
  subtitle,
  align = 'center',
}: {
  title: string;
  subtitle?: string;
  align?: 'center' | 'left';
}) {
  return (
    <Item className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">{title}</h2>
      {subtitle && <p className="mt-4 text-lg text-muted">{subtitle}</p>}
    </Item>
  );
}

/** Brilho roxo/magenta de fundo: gradiente radial, sem filtro de desfoque. */
export function Glow({ className }: { className: string }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(168_85_247/0.28),rgb(192_38_211/0.1)_55%,transparent)] ${className}`}
    />
  );
}
