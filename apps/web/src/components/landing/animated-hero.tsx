'use client';

import { domAnimation, LazyMotion, MotionConfig, stagger } from 'motion/react';
import * as m from 'motion/react-m';
import Link from 'next/link';
import { hero, stats } from './content';
import { GradientBackground } from './gradient-background';
import { StatCounter } from './stat-counter';
import { WaveRibbon } from './wave-ribbon';

const sequence = {
  hidden: {},
  visible: { transition: { delayChildren: stagger(0.12, { startDelay: 0.1 }) } },
};

const item = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
};

const buttonClass =
  'group inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 font-semibold text-white transition-transform duration-200 motion-safe:hover:-translate-y-0.5';

export function AnimatedHero() {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <section className="theme-dark relative isolate overflow-hidden">
          <GradientBackground />
          <m.div
            variants={sequence}
            initial="hidden"
            animate="visible"
            className="flex min-h-[min(100svh-2.25rem,54rem)] flex-col justify-end pt-28 text-center"
          >
            <div className="mx-auto my-auto max-w-4xl px-5">
              <m.p
                variants={item}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-4 py-1.5 text-sm font-medium"
              >
                <svg
                  viewBox="0 0 16 16"
                  className="size-4 text-sun"
                  fill="currentColor"
                  aria-hidden
                >
                  <path d="M8 1a5 5 0 0 0-5 5c0 3.6 5 9 5 9s5-5.4 5-9a5 5 0 0 0-5-5Zm0 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" />
                </svg>
                {hero.badge}
              </m.p>
              <m.h1
                variants={item}
                className="mt-6 text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-6xl lg:text-7xl"
              >
                {hero.title.before}{' '}
                <span className="whitespace-nowrap bg-linear-to-r from-[#7aa2ff] via-[#b07cff] to-[#f472b6] bg-clip-text text-transparent">
                  {hero.title.highlight}
                </span>{' '}
                {hero.title.after}
              </m.h1>
              <m.p
                variants={item}
                className="mx-auto mt-5 max-w-xl text-lg text-balance text-white/90"
              >
                {hero.description}
              </m.p>
              <m.div
                variants={item}
                className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4"
              >
                <Link
                  href={hero.primary.href}
                  className={`${buttonClass} bg-linear-to-r from-blue-600 to-purple-600`}
                >
                  {hero.primary.label}
                  <svg
                    viewBox="0 0 20 20"
                    className="size-5 transition-transform duration-200 motion-safe:group-hover:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M4 10h12M11 5l5 5-5 5" />
                  </svg>
                </Link>
                <a
                  href={hero.secondary.href}
                  className={`${buttonClass} border border-white/30 bg-black/25`}
                >
                  {hero.secondary.label}
                </a>
              </m.div>
            </div>

            <m.div variants={item}>
              <WaveRibbon className="h-32 sm:h-44" />
            </m.div>
            <m.ul
              variants={item}
              aria-label="Nossos números"
              className="mx-auto grid w-full max-w-2xl grid-cols-3 gap-4 px-5 pt-2 pb-10 sm:gap-8"
            >
              {stats.map((stat) => (
                <StatCounter key={stat.label} {...stat} />
              ))}
            </m.ul>
          </m.div>
        </section>
      </MotionConfig>
    </LazyMotion>
  );
}
