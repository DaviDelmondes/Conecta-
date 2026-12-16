import { Suspense, type ReactNode } from 'react';
import { DemoNote, Logo } from '@/components/brand';

export default function AccessLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <DemoNote />
      <main className="mx-auto max-w-xl px-5 py-10 pb-24">
        <Logo />
        <div className="mt-10">
          <Suspense>{children}</Suspense>
        </div>
      </main>
    </>
  );
}
