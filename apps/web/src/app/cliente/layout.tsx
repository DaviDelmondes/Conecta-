import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PanelShell } from '@/components/panel-shell';

export const metadata: Metadata = { title: 'Painel do cliente' };

export default function Layout({ children }: { children: ReactNode }) {
  return <PanelShell role="CLIENT">{children}</PanelShell>;
}
