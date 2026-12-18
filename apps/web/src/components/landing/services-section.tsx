import Link from 'next/link';
import { Icon } from '@/components/icons';
import { services } from '@/content/landing';
import { ImageSlot } from './image-slot';
import { Glow, Item, Reveal, SectionHeading } from './reveal';

export function ServicesSection() {
  return (
    <section id="servicos" className="relative isolate scroll-mt-4 overflow-hidden bg-black">
      <Glow className="top-10 left-1/2 size-[46rem] -translate-x-1/2" />
      <Reveal className="mx-auto max-w-6xl px-5 py-24">
        <SectionHeading title={services.title} subtitle={services.subtitle} />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.items.map((item) => (
            <li key={item.title}>
              <Item className="h-full">
                <article
                  className={`group flex h-full flex-col overflow-hidden rounded-2xl p-3 transition-[translate,box-shadow,border-color] motion-safe:hover:-translate-y-1.5 ${
                    item.featured
                      ? 'bg-linear-to-br from-[#c026d3] to-[#7c3aed] shadow-[0_20px_60px_-20px_rgb(192_38_211/0.7)]'
                      : 'border border-[#7c3aed]/40 bg-black hover:border-[#a78bfa] hover:shadow-[0_0_40px_-12px_rgb(168_85_247/0.9)]'
                  }`}
                >
                  <div className="overflow-hidden rounded-xl">
                    <ImageSlot
                      src={item.image}
                      alt={item.title}
                      width={800}
                      height={500}
                      icon={item.icon}
                    />
                  </div>
                  <div className="flex flex-1 flex-col px-2 pt-5 pb-2">
                    <h3 className="text-xl font-semibold">{item.title}</h3>
                    <p className={`mt-2 flex-1 ${item.featured ? 'text-white/90' : 'text-muted'}`}>
                      {item.text}
                    </p>
                    <Link
                      href={`/cliente/pedidos/novo?servico=${item.service}`}
                      className={`mt-5 inline-flex min-h-10 w-fit items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors ${
                        item.featured
                          ? 'bg-white text-[#4c1d95] hover:bg-white/90'
                          : 'border border-white/25 hover:border-[#a78bfa] hover:bg-white/5'
                      }`}
                    >
                      {services.cta}
                      <Icon
                        name="arrowRight"
                        className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5"
                      />
                      <span className="sr-only">{item.title}</span>
                    </Link>
                  </div>
                </article>
              </Item>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
