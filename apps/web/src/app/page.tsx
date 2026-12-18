import Link from 'next/link';
import { DemoNote, Logo } from '@/components/brand';
import { CatalogList } from '@/components/catalog-list';
import { AnimatedHero } from '@/components/landing/animated-hero';
import { FeatureGrid } from '@/components/landing/feature-grid';
import { HowItWorks } from '@/components/landing/how-it-works';

export default function HomePage() {
  return (
    <>
      <DemoNote />
      <div className="relative">
        <header className="theme-dark absolute inset-x-0 top-0 z-10">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
            <Logo />
            <nav aria-label="Principal" className="flex items-center gap-2 sm:gap-6">
              <a href="#servicos" className="hidden font-medium hover:underline sm:inline">
                Serviços
              </a>
              <a href="#como-funciona" className="hidden font-medium hover:underline sm:inline">
                Como funciona
              </a>
              <Link
                href="/entrar"
                className="inline-flex min-h-11 items-center rounded-lg bg-black/50 px-3 font-medium sm:px-4 hover:bg-black/70"
              >
                Entrar
              </Link>
              <Link
                href="/cadastro"
                className="inline-flex min-h-11 items-center rounded-lg bg-white px-3 font-semibold whitespace-nowrap text-night sm:px-4 hover:bg-white/90"
              >
                Criar conta
              </Link>
            </nav>
          </div>
        </header>

        <main>
          <AnimatedHero />

          <section id="servicos" className="theme-dark bg-night">
            <div className="mx-auto max-w-6xl px-5 py-20">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Do pedido ao relatório, tudo claro
              </h2>
              <FeatureGrid />
              <h2 id="precos" className="mt-20 scroll-mt-8 text-3xl font-bold tracking-tight">
                Serviços e preços
              </h2>
              <p className="mt-2 text-muted">Valores de exemplo, enquanto o catálogo é definido.</p>
              <CatalogList />
            </div>
          </section>

          <HowItWorks />
        </main>
      </div>

      <footer className="theme-dark border-t border-white/10 bg-night">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-muted">
          <Logo />
          <p>Precisou? Conectaê!</p>
        </div>
      </footer>
    </>
  );
}
