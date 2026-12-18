import { Icon } from '@/components/icons';
import { guarantees, why } from '@/content/landing';
import { Glow, Item, Reveal, SectionHeading } from './reveal';

export function WhySection() {
  const [first, second] = why.cards;
  return (
    <section id="por-que" className="relative isolate scroll-mt-4 overflow-hidden bg-black">
      <Glow className="top-1/3 left-1/2 size-[50rem] -translate-x-1/2" />
      <Reveal className="mx-auto max-w-6xl px-5 py-24">
        <SectionHeading title={why.title} subtitle={why.subtitle} />
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {first && (
            <Item className="h-full">
              <article className="h-full rounded-2xl border-2 border-[#7c3aed] bg-black/60 p-7 transition-[translate,box-shadow] hover:shadow-[0_0_40px_-10px_rgb(124_58_237/0.8)] motion-safe:hover:-translate-y-1">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-2xl font-semibold">{first.title}</h3>
                  <Icon name={first.icon} className="size-7 shrink-0 text-[#c4b5fd]" />
                </div>
                <p className="mt-8 text-white/75">{first.text}</p>
              </article>
            </Item>
          )}
          {second && (
            <Item className="h-full">
              <article className="h-full rounded-2xl bg-linear-to-br from-[#7c3aed] to-[#c026d3] p-7 shadow-[0_20px_60px_-20px_rgb(192_38_211/0.7)] transition-[translate] motion-safe:hover:-translate-y-1">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-2xl font-semibold">{second.title}</h3>
                  <Icon name={second.icon} className="size-7 shrink-0" />
                </div>
                <p className="mt-8 text-white/90">{second.text}</p>
              </article>
            </Item>
          )}
        </div>
        <ul className="mt-5 grid gap-5 md:grid-cols-3">
          {guarantees.map((item) => (
            <li key={item.title}>
              <Item className="flex h-full gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <span
                  aria-hidden
                  className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#7c3aed]/25 text-[#c4b5fd]"
                >
                  <Icon name={item.icon} className="size-6" />
                </span>
                <span>
                  <span className="block font-semibold">{item.title}</span>
                  <span className="mt-1 block text-sm text-muted">{item.text}</span>
                </span>
              </Item>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
