import Link from 'next/link';
import { DemoNote, Logo } from '@/components/brand';
import { CatalogList } from '@/components/catalog-list';
import { AnimatedHero } from '@/components/landing/animated-hero';
import { FeatureGrid } from '@/components/landing/feature-grid';

const steps = [
  {
    title: 'Escolha ou descreva',
    text: 'Peça um serviço do catálogo, com preço fixo, ou conte o problema para receber um orçamento.',
  },
  {
    title: 'Aprove e pague',
    text: 'Você vê o valor e o que está incluído antes de decidir. O preço fica registrado no pedido.',
  },
  {
    title: 'Receba nosso técnico',
    text: 'Marcamos o horário e avisamos o nome de quem vai. No fim, você recebe o relatório e confirma.',
  },
];

const guarantees = [
  {
    title: 'O preço só muda com o seu sim',
    text: 'Apareceu um imprevisto? Enviamos um orçamento complementar com o motivo. Sem a sua aprovação, nada é feito nem cobrado.',
  },
  {
    title: 'Você sabe quem vai',
    text: 'Os técnicos são da nossa equipe. Você recebe o nome antes da visita, e nenhum outro técnico vê o seu endereço.',
  },
  {
    title: 'Seus dados, sua autorização',
    text: 'Ninguém mexe no seu computador sem você autorizar o acesso e ser avisado sobre o backup. Não ficamos com cópias.',
  },
];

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

          <section id="como-funciona" className="bg-mist">
            <div className="mx-auto max-w-6xl px-5 py-20">
              <h2 className="text-3xl font-bold tracking-tight">Como funciona</h2>
              <ol className="mt-10 grid gap-10 md:grid-cols-3">
                {steps.map((step, index) => (
                  <li key={step.title}>
                    <span
                      aria-hidden
                      className="grid size-11 place-items-center rounded-lg bg-sun font-display text-xl font-extrabold"
                    >
                      {index + 1}
                    </span>
                    <h3 className="mt-4 text-xl font-semibold">{step.title}</h3>
                    <p className="mt-2 text-muted">{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="mx-auto grid max-w-6xl gap-10 px-5 py-20 lg:grid-cols-[1fr_1.6fr]">
            <h2 className="text-3xl font-bold tracking-tight">O que vale em todo atendimento</h2>
            <dl className="space-y-8">
              {guarantees.map((item) => (
                <div key={item.title}>
                  <dt className="text-xl font-semibold">{item.title}</dt>
                  <dd className="mt-1 max-w-xl text-muted">{item.text}</dd>
                </div>
              ))}
            </dl>
          </section>
        </main>
      </div>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-muted">
          <Logo />
          <p>Precisou? Conectaê!</p>
        </div>
      </footer>
    </>
  );
}
