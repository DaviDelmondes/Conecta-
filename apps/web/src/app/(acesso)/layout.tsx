import { Suspense, type ReactNode } from 'react';
import { AuthSplit } from '@/components/access/auth-split';
import { DemoNote } from '@/components/brand';

export default function AccessLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <DemoNote />
      <main>
        <AuthSplit>
          <Suspense>{children}</Suspense>
        </AuthSplit>
      </main>
    </>
  );
}
