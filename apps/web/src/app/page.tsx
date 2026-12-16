import Form from 'next/form';
import Link from 'next/link';
import { DemoNote, Logo } from '@/components/brand';
import { CatalogList } from '@/components/catalog-list';
import { ButtonLink } from '@/components/ui';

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

const example = [
  { when: 'Segunda, 12h', what: 'Pedido feito e pago' },
  { when: 'Segunda, 15h', what: 'Agendado para quinta, às 14h' },
  { when: 'Quinta, 14h', what: 'Joana Prado, da equipe Conectaê, chega para instalar' },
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
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
        <Logo />
        <nav aria-label="Principal" className="flex items-center gap-2 sm:gap-6">
          <a href="#servicos" className="hidden font-medium hover:text-brand sm:inline">
            Serviços
          </a>
          <a href="#como-funciona" className="hidden font-medium hover:text-brand sm:inline">
            Como funciona
          </a>
          <Link href="/entrar" className="px-2 py-2 font-medium hover:text-brand">
            Entrar
          </Link>
          <ButtonLink href="/cadastro">Criar conta</ButtonLink>
        </nav>
      </header>

      <main>
        <section className="bg-brand text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 lg:grid-cols-[1.05fr_1fr] lg:py-24">
            <div>
              <h1 className="text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-6xl">
                Suporte de&nbsp;TI com preço combinado antes
              </h1>
              <p className="mt-5 max-w-lg text-lg text-white/90">
                Formatação, rede, backup e outros problemas resolvidos pela equipe da Conectaê, em
                São Paulo e região metropolitana.
              </p>
              <Form
                action="/cliente/pedidos/novo"
                className="mt-8 rounded-xl bg-white p-3 text-ink sm:flex sm:gap-3"
              >
                <label htmlFor="titulo" className="sr-only">
                  O que está acontecendo?
                </label>
                <input
                  id="titulo"
                  name="titulo"
                  maxLength={120}
                  placeholder="Ex.: meu notebook está muito lento"
                  className="min-h-12 w-full min-w-0 rounded-lg px-3 placeholder:text-muted"
                />
                <button
                  type="submit"
                  className="mt-2 min-h-12 w-full shrink-0 rounded-lg bg-sun px-5 font-bold text-ink hover:bg-[#f5bf1f] sm:mt-0 sm:w-auto"
                >
                  Pedir orçamento
                </button>
              </Form>
            </div>

            <figure className="rounded-2xl bg-white p-5 text-ink sm:p-6">
              <figcaption className="mb-4">
                <span className="flex items-baseline justify-between gap-4 font-display text-xl font-bold">
                  Instalação de rede Wi-Fi <span className="whitespace-nowrap">R$ 290,00</span>
                </span>
                <span className="text-muted">Exemplo de pedido, com dados fictícios</span>
              </figcaption>
              <ol className="space-y-4">
                {example.map((item) => (
                  <li key={item.when} className="border-l-2 border-brand pl-4">
                    <span className="block text-muted">{item.when}</span>
                    <span className="font-semibold">{item.what}</span>
                  </li>
                ))}
              </ol>
            </figure>
          </div>
        </section>

        <section id="servicos" className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="text-3xl font-bold tracking-tight">Serviços e preços</h2>
          <p className="mt-2 text-muted">Valores de exemplo, enquanto o catálogo é definido.</p>
          <CatalogList />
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

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-muted">
          <Logo />
          <p>Precisou? Conectaê!</p>
        </div>
      </footer>
    </>
  );
}
