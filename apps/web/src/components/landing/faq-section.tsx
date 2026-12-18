'use client';

import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useId, useState } from 'react';
import { Icon } from '@/components/icons';
import { faq } from '@/content/landing';
import { Item, Reveal, SectionHeading } from './reveal';

function Question({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] transition-colors hover:border-[#7c3aed]/60">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((value) => !value)}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-lg font-semibold"
        >
          {question}
          <Icon
            name="plus"
            className={`size-6 shrink-0 text-[#c4b5fd] transition-transform duration-300 ${open ? 'rotate-45' : ''}`}
          />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <m.div
            id={id}
            role="region"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <p className="px-5 pb-5 text-muted">{answer}</p>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FaqSection() {
  return (
    <section id="perguntas" className="relative isolate scroll-mt-4 bg-black">
      <Reveal className="mx-auto max-w-3xl px-5 py-24">
        <SectionHeading title={faq.title} />
        <div className="mt-12 space-y-3">
          {faq.items.map((item) => (
            <Item key={item.question}>
              <Question {...item} />
            </Item>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
