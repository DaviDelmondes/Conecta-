'use client';

import { useScroll, useSpring } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef } from 'react';
import { Icon } from '@/components/icons';
import { steps } from '@/content/landing';
import { Glow, Item, Reveal, SectionHeading } from './reveal';

/** Quatro etapas ligadas por uma linha que se preenche conforme a seção passa pela tela. */
export function StepsSection() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 55%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  // Com movimento reduzido, o CSS ignora a escala e a linha já aparece cheia.
  const fill = progress;

  return (
    <section id="como-funciona" className="relative isolate scroll-mt-4 overflow-hidden bg-black">
      <Glow className="top-0 right-[-10%] size-[40rem]" />
      <Reveal className="mx-auto max-w-6xl px-5 py-24">
        <SectionHeading title={steps.title} align="left" />
        <ol ref={ref} className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
          {/* Trilho e preenchimento: horizontal no computador, vertical no celular. */}
          <span
            aria-hidden
            className="absolute top-7 bottom-7 left-7 w-px bg-white/10 md:top-7 md:right-[12.5%] md:bottom-auto md:left-[12.5%] md:h-px md:w-auto"
          />
          <m.span
            aria-hidden
            style={{ scaleY: fill }}
            className="absolute top-7 bottom-7 left-7 w-px origin-top bg-linear-to-b motion-reduce:transform-none! from-[#a78bfa] to-[#e879f9] md:hidden"
          />
          <m.span
            aria-hidden
            style={{ scaleX: fill }}
            className="absolute top-7 right-[12.5%] left-[12.5%] hidden h-px origin-left bg-linear-to-r motion-reduce:transform-none! from-[#a78bfa] to-[#e879f9] md:block"
          />
          {steps.items.map((step, index) => (
            <li key={step.title} className="relative">
              <Item className="flex gap-5 md:flex-col md:items-center md:text-center">
                <span className="relative grid size-14 shrink-0 place-items-center rounded-2xl border border-[#a78bfa]/50 bg-[#12062c] text-[#c4b5fd] shadow-[0_0_30px_-8px_rgb(168_85_247/0.8)]">
                  <Icon name={step.icon} className="size-6" />
                  <span className="sr-only">Etapa {index + 1}:</span>
                </span>
                <span>
                  <span className="block text-xl font-semibold">{step.title}</span>
                  <span className="mt-2 block text-muted">{step.text}</span>
                </span>
              </Item>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}
