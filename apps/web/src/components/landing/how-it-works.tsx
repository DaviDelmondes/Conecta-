'use client';

import * as m from 'motion/react-m';
import { Icon } from '@/components/icons';
import { fadeUp, MotionProvider, sequence } from '@/components/motion';
import { guarantees, steps } from './content';

const reveal = {
  initial: 'hidden',
  whileInView: 'visible',
  viewport: { once: true, amount: 0.25 },
} as const;

/** "Como funciona" e "O que vale em todo atendimento", no mesmo fundo escuro da página. */
export function HowItWorks() {
  return (
    <MotionProvider>
      <section id="como-funciona" className="theme-dark relative isolate overflow-hidden bg-night">
        <div
          aria-hidden
          className="absolute top-0 left-1/2 -z-10 h-80 w-[60rem] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(124_58_237/0.22),transparent)]"
        />
        <div className="mx-auto max-w-6xl px-5 py-20">
          <m.h2
            variants={fadeUp}
            {...reveal}
            className="text-3xl font-bold tracking-tight sm:text-4xl"
          >
            Como funciona
          </m.h2>
          <m.ol
            variants={sequence(0.12)}
            {...reveal}
            className="relative mt-10 grid gap-5 md:grid-cols-3"
          >
            {/* Linha que liga as etapas no computador. */}
            <span
              aria-hidden
              className="absolute top-11 right-[16%] left-[16%] hidden h-px bg-linear-to-r from-brand/0 via-brand/60 to-brand/0 md:block"
            />
            {steps.map((step, index) => (
              <m.li
                key={step.title}
                variants={fadeUp}
                className="relative rounded-card border border-white/10 bg-white/[0.03] p-6 transition-[translate,border-color] hover:border-brand/50 motion-safe:hover:-translate-y-1"
              >
                <span
                  aria-hidden
                  className="bg-brand-gradient grid size-11 place-items-center rounded-xl font-display text-xl font-extrabold text-white shadow-[0_10px_24px_-8px_rgb(124_58_237/0.9)]"
                >
                  {index + 1}
                </span>
                <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-muted">{step.text}</p>
              </m.li>
            ))}
          </m.ol>
        </div>

        <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-24 lg:grid-cols-[1fr_1.6fr]">
          <m.h2
            variants={fadeUp}
            {...reveal}
            className="text-3xl font-bold tracking-tight sm:text-4xl"
          >
            O que vale em{' '}
            <span className="bg-linear-to-r from-[#a78bfa] to-[#f472b6] bg-clip-text text-transparent">
              todo atendimento
            </span>
          </m.h2>
          <m.ul variants={sequence(0.1)} {...reveal} className="space-y-4">
            {guarantees.map((item) => (
              <m.li
                key={item.title}
                variants={fadeUp}
                className="flex gap-4 rounded-card border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-brand/50"
              >
                <span
                  aria-hidden
                  className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#7c3aed]/25 text-[#c4b5fd]"
                >
                  <Icon name={item.icon} className="size-6" />
                </span>
                <span>
                  <span className="block text-lg font-semibold">{item.title}</span>
                  <span className="mt-1 block text-muted">{item.text}</span>
                </span>
              </m.li>
            ))}
          </m.ul>
        </div>
      </section>
    </MotionProvider>
  );
}
