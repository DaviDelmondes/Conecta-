import Form from 'next/form';
import Link from 'next/link';
import { DemoNote, Logo } from '@/components/brand';
import { ButtonLink } from '@/components/ui';

const steps = [
  {
    title: 'Conte o que precisa',
    text: 'Descreva o problema, anexe fotos e diga se prefere atendimento remoto ou no local.',
  },
  {
    title: 'Compare as propostas',
    text: 'Veja valor, prazo e avaliações lado a lado. Converse e faça uma contraproposta.',
  },
  {
    title: 'Contrate e acompanhe',
    text: 'O valor e o escopo ficam registrados. O profissional recebe depois que você confirma.',
  },
];

/** Exemplos de pedidos, não categorias: cada um só preenche o título do formulário. */
const problems = [
  { title: 'Meu computador está lento', text: 'Demora para ligar, trava ou esquenta' },
  { title: 'O Wi-Fi não chega em todo lugar', text: 'Sinal fraco ou quedas em casa ou na loja' },
  { title: 'Preciso formatar meu computador', text: 'Com cópia dos arquivos antes de começar' },
  { title: 'Quero um backup automático', text: 'Para não depender de um único aparelho' },
];

const example = [
  { who: 'Profissional A', price: 'R$ 280,00', time: '2 dias', scope: 'Limpeza e pasta térmica' },
  {
    who: 'Profissional B',
    price: 'R$ 330,00',
    time: '2 dias',
    scope: 'Inclui backup e revisão em 7 dias',
  },
  { who: 'Profissional C', price: 'R$ 240,00', time: '4 dias', scope: 'Retira e entrega' },
];

const guarantees = [
  {
    title: 'Preço só muda com o seu sim',
    text: 'Apareceu um imprevisto? O profissional envia o valor e o motivo. Sem a sua aprovação, não há cobrança.',
  },
  {
    title: 'Seu endereço fica guardado',
    text: 'Até a contratação ser paga, os profissionais veem só o bairro e a cidade.',
  },
  {
    title: 'Seus dados, sua autorização',
    text: 'Ninguém mexe no seu computador sem você autorizar o acesso e ser avisado sobre o backup.',
  },
];

export default function HomePage() {
  return (
    <>
      <DemoNote />
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
        <Logo />
        <nav aria-label="Principal" className="flex items-center gap-2 sm:gap-6">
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
                Descreva o problema e receba propostas de profissionais da equipe Conectaê, em São
                Paulo e região.
              </p>
              <Form
                action="/cliente/solicitacoes/nova"
                className="mt-8 rounded-xl bg-white p-3 text-ink sm:flex sm:gap-3"
              >
                <label htmlFor="titulo" className="sr-only">
                  Do que você precisa?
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
                  Pedir propostas
                </button>
              </Form>
            </div>

            <figure className="rounded-2xl bg-white p-5 text-ink sm:p-6">
              <figcaption className="mb-4">
                <span className="block font-display text-xl font-bold">
                  Notebook lento e esquentando
                </span>
                <span className="text-muted">Exemplo de comparação, com valores fictícios</span>
              </figcaption>
              <ul className="divide-y divide-line">
                {example.map((item) => (
                  <li key={item.who} className="grid grid-cols-[1fr_auto] gap-x-4 py-4 last:pb-0">
                    <span className="font-semibold">{item.who}</span>
                    <span className="text-right font-display text-xl font-bold">{item.price}</span>
                    <span className="text-muted">{item.scope}</span>
                    <span className="text-right text-muted">{item.time}</span>
                  </li>
                ))}
              </ul>
            </figure>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="text-3xl font-bold tracking-tight">Com o que podemos ajudar</h2>
          <ul className="mt-8 grid gap-x-10 sm:grid-cols-2">
            {problems.map((problem) => (
              <li key={problem.title} className="border-t border-line">
                <Link
                  href={{
                    pathname: '/cliente/solicitacoes/nova',
                    query: { titulo: problem.title },
                  }}
                  className="group block py-5"
                >
                  <span className="text-xl font-semibold group-hover:text-brand group-hover:underline">
                    {problem.title}
                  </span>
                  <span className="mt-1 block text-muted">{problem.text}</span>
                </Link>
              </li>
            ))}
          </ul>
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
          <h2 className="text-3xl font-bold tracking-tight">O que vale em toda contratação</h2>
          <dl className="space-y-8">
            {guarantees.map((item) => (
              <div key={item.title}>
                <dt className="text-xl font-semibold">{item.title}</dt>
                <dd className="mt-1 max-w-xl text-muted">{item.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-20">
          <div className="rounded-2xl bg-ink px-6 py-10 text-white sm:px-10">
            <h2 className="text-2xl font-bold">É profissional de TI?</h2>
            <p className="mt-2 max-w-xl text-white/85">
              Por enquanto, os atendimentos são feitos por uma equipe fechada, que entra por
              convite. Se você recebeu o seu, abra o link para completar o perfil.
            </p>
          </div>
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
