'use client';

import { formatCents } from '@conectae/shared';
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import * as m from 'motion/react-m';
import { useDemo } from '@/lib/demo/store';
import { features } from './content';
import { FeatureCard } from './feature-card';

export function FeatureGrid() {
  const { state } = useDemo();
  const catalogCards = state.catalog
    .filter((item) => item.active)
    .map((item) => ({
      title: item.name,
      value: formatCents(item.priceCents),
      caption: 'Preço fixo',
    }));

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <ul className="mx-auto mt-10 grid max-w-lg gap-6 lg:max-w-none lg:grid-cols-3">
          {features.map((feature, index) => (
            <m.li
              key={feature.label}
              className="min-w-0"
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: index * 0.12, ease: 'easeOut' }}
            >
              <FeatureCard
                {...feature}
                cards={feature.cards === 'catalog' ? catalogCards : feature.cards}
              />
            </m.li>
          ))}
        </ul>
      </MotionConfig>
    </LazyMotion>
  );
}
