'use client';

import { animate, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import type { Stat } from './content';

export function StatCounter({ value, decimals = 0, prefix = '', suffix = '', label }: Stat) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();

  const format = (number: number) =>
    prefix +
    number.toLocaleString('pt-BR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }) +
    suffix;
  const final = value === null ? `${prefix}00${suffix}` : format(value);

  useEffect(() => {
    const element = ref.current;
    if (!element || !inView || reduced || value === null) return;
    // Escreve direto no elemento: um render do React por quadro seria desperdício.
    const controls = animate(0, value, {
      duration: 1.6,
      ease: 'easeOut',
      onUpdate: (current) => {
        element.textContent = format(current);
      },
    });
    return () => {
      controls.stop();
      element.textContent = final;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `format` só depende das props abaixo
  }, [inView, reduced, value, final]);

  return (
    <li className="min-w-0">
      <span
        aria-hidden
        ref={ref}
        className="block font-display text-2xl font-extrabold tabular-nums sm:text-3xl"
      >
        {final}
      </span>
      <span className="sr-only">{value === null ? 'A preencher:' : final}</span>
      <span className="block text-sm text-balance text-white/80">
        {label}
        {value === null && <span className="block text-amber-200">[preencher]</span>}
      </span>
    </li>
  );
}
