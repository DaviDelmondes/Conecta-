'use client';

import * as m from 'motion/react-m';
import type { ReactNode } from 'react';
import { MotionProvider } from '@/components/motion';

/** Transição leve entre páginas: só opacidade, para não brigar com as animações de cada tela. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <MotionProvider>
      <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        {children}
      </m.div>
    </MotionProvider>
  );
}
