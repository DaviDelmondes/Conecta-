'use client';

import * as m from 'motion/react-m';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Logo } from '@/components/brand';
import { fadeUp, MotionProvider, sequence, slideIn } from '@/components/motion';
import { asset } from '@/lib/asset';
import { accessScreens } from './content';
import { LaptopIllustration, ProfileIllustration } from './illustrations';

const illustrations = { laptop: LaptopIllustration, profile: ProfileIllustration };

/** Moldura das telas de acesso: painel roxo à esquerda e o formulário num card branco. */
export function AuthSplit({ children }: { children: ReactNode }) {
  // Na versão estática os endereços terminam com barra.
  const pathname = usePathname().replace(/(.)\/$/, '$1');
  const screen = accessScreens[pathname] ?? accessScreens['/entrar']!;
  const Illustration = illustrations[screen.illustration];

  return (
    <MotionProvider>
      <div className="bg-brand-panel relative isolate min-h-[calc(100svh-2.25rem)] overflow-hidden">
        <div
          aria-hidden
          className="absolute -top-1/4 -right-1/4 -z-10 size-[70vmax] rounded-full bg-[radial-gradient(closest-side,rgb(168_85_247/0.35),transparent)] motion-safe:animate-drift"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-8 lg:min-h-[calc(100svh-2.25rem)] lg:grid-cols-[1fr_minmax(0,28rem)] lg:gap-16 lg:py-12">
          <m.div variants={sequence()} initial="hidden" animate="visible" className="theme-dark">
            <m.div variants={fadeUp}>
              <Logo />
            </m.div>
            <m.h1
              variants={fadeUp}
              className="mt-8 text-3xl font-extrabold tracking-tight sm:text-5xl lg:mt-14"
            >
              {screen.title}
            </m.h1>
            <m.p variants={fadeUp} className="mt-3 max-w-md text-lg text-white/85">
              {screen.subtitle}
            </m.p>
            <m.div variants={fadeUp} className="mt-10 hidden max-w-md lg:block">
              {screen.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- export estático, sem otimizador
                <img
                  src={asset(screen.image)}
                  alt=""
                  className="w-full motion-safe:animate-float"
                />
              ) : (
                <Illustration className="w-full drop-shadow-[0_20px_40px_rgb(0_0_0/0.35)] motion-safe:animate-float" />
              )}
            </m.div>
          </m.div>

          <m.div
            variants={slideIn}
            initial="hidden"
            animate="visible"
            className="rounded-card bg-white p-6 text-ink shadow-float sm:p-8"
          >
            {children}
          </m.div>
        </div>
      </div>
    </MotionProvider>
  );
}
