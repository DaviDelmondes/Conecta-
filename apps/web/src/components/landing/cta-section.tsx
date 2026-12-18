import Link from 'next/link';
import { Icon } from '@/components/icons';
import { cta } from '@/content/landing';
import { whatsappHref } from '@/content/site';
import { Glow, Item, Reveal } from './reveal';

export function CtaSection() {
  const whatsapp = whatsappHref();
  const secondary =
    'inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#a78bfa]/60 px-6 font-semibold transition-colors hover:bg-white/5';
  return (
    <section id="contato" className="relative isolate scroll-mt-4 overflow-hidden bg-black">
      <Glow className="top-1/2 left-1/2 size-[44rem] -translate-1/2" />
      <Reveal className="mx-auto max-w-3xl px-5 py-28 text-center">
        <Item>
          <h2 className="text-4xl font-bold tracking-tight sm:text-6xl">{cta.title}</h2>
        </Item>
        <Item>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted">{cta.subtitle}</p>
        </Item>
        <Item className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={cta.primary.href}
            className="bg-linear-to-r from-[#7c3aed] to-[#c026d3] group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 font-semibold text-white transition-transform motion-safe:hover:-translate-y-0.5"
          >
            {cta.primary.label}
            <Icon
              name="arrowRight"
              className="size-5 transition-transform motion-safe:group-hover:translate-x-1"
            />
          </Link>
          {whatsapp ? (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className={`${secondary} justify-center`}
            >
              <Icon name="chat" className="size-5" />
              {cta.whatsapp}
              <span className="sr-only">(abre em nova aba)</span>
            </a>
          ) : (
            <Link href={cta.fallback.href} className={`${secondary} justify-center`}>
              {cta.fallback.label}
            </Link>
          )}
        </Item>
      </Reveal>
    </section>
  );
}
