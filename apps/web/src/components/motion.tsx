'use client';

import { domAnimation, LazyMotion, MotionConfig, stagger } from 'motion/react';
import type { ReactNode } from 'react';

/** Carrega só as animações básicas do Motion e respeita `prefers-reduced-motion`. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

const ease = [0.22, 1, 0.36, 1] as const;

/** Pai de uma sequência: os filhos com `fadeUp` entram um depois do outro. */
export const sequence = (interval = 0.12, startDelay = 0.1) => ({
  hidden: {},
  visible: { transition: { delayChildren: stagger(interval, { startDelay }) } },
});

export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

export const slideIn = {
  hidden: { opacity: 0, x: 32 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease, delay: 0.15 } },
};
