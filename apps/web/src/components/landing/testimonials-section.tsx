'use client';

import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { Icon } from '@/components/icons';
import { Avatar } from '@/components/panel/avatar';
import { testimonials } from '@/content/landing';
import { site } from '@/content/site';
import { ImageSlot } from './image-slot';
import { Item, Reveal, SectionHeading } from './reveal';

/** Desligada por padrão: só aparece com `site.testimonialsEnabled` e depoimentos reais. */
export function TestimonialsSection() {
  const [index, setIndex] = useState(0);
  const items = testimonials.items;
  if (!site.testimonialsEnabled || items.length === 0) return null;
  const current = items[index]!;
  const go = (delta: number) => setIndex((value) => (value + delta + items.length) % items.length);
  const arrow =
    'grid size-11 place-items-center rounded-xl border border-white/20 transition-colors hover:border-[#a78bfa] hover:bg-white/5';

  return (
    <section aria-label={testimonials.title} className="bg-black">
      <Reveal className="mx-auto max-w-6xl px-5 py-24">
        <SectionHeading title={testimonials.title} subtitle={testimonials.subtitle} align="left" />
        <Item className="mt-12">
          <AnimatePresence mode="wait">
            <m.figure
              key={index}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="grid items-center gap-8 md:grid-cols-[1fr_16rem]"
            >
              <div>
                <Icon name="quote" className="size-10 text-[#a78bfa]" />
                <blockquote className="mt-4 text-2xl leading-snug font-medium">
                  “{current.quote}”
                </blockquote>
                <figcaption className="mt-5 text-muted">
                  <strong className="text-white">{current.name}</strong> · {current.role}
                </figcaption>
              </div>
              <div className="overflow-hidden rounded-2xl">
                {current.image ? (
                  <ImageSlot src={current.image} alt={current.name} width={600} height={600} />
                ) : (
                  <Avatar name={current.name} className="size-32 text-3xl" />
                )}
              </div>
            </m.figure>
          </AnimatePresence>
          <div className="mt-8 flex items-center gap-4">
            <button type="button" className={arrow} onClick={() => go(-1)}>
              <Icon name="chevronRight" className="size-5 rotate-180" />
              <span className="sr-only">Depoimento anterior</span>
            </button>
            <span aria-live="polite" className="tabular-nums">
              {index + 1}/{items.length}
            </span>
            <button type="button" className={arrow} onClick={() => go(1)}>
              <Icon name="chevronRight" className="size-5" />
              <span className="sr-only">Próximo depoimento</span>
            </button>
          </div>
        </Item>
      </Reveal>
    </section>
  );
}
