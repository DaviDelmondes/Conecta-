import { APP_NAME, APP_TAGLINE } from '@conectae/shared';
import type { Metadata } from 'next';
import { Bricolage_Grotesque, Figtree } from 'next/font/google';
import type { ReactNode } from 'react';
import { Toast } from '@/components/toast';
import './globals.css';

const heading = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-heading' });
const body = Figtree({ subsets: ['latin'], variable: '--font-body' });

export const metadata: Metadata = {
  title: { default: `${APP_NAME}: suporte de TI em São Paulo`, template: `%s | ${APP_NAME}` },
  description: APP_TAGLINE,
  // Enquanto for demonstração com dados fictícios, fica fora dos buscadores.
  robots: { index: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className={`${heading.variable} ${body.variable}`}
    >
      <body className="min-h-screen font-sans antialiased">
        {children}
        <Toast />
      </body>
    </html>
  );
}
