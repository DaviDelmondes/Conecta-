import Link from 'next/link';
import { Icon } from '@/components/icons';
import { about } from '@/content/landing';
import { ImageSlot } from './image-slot';
import { Glow, Item, Reveal } from './reveal';

export function AboutSection() {
  return (
    <section id="sobre" className="relative isolate scroll-mt-4 overflow-hidden bg-black">
      <Glow className="top-1/4 -left-40 size-[36rem]" />
      <Reveal className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-24 lg:grid-cols-2">
        <div>
          <Item>
            <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">{about.title}</h2>
          </Item>
          {about.text.map((paragraph) => (
            <Item key={paragraph}>
              <p className="mt-5 max-w-xl text-lg text-muted">{paragraph}</p>
            </Item>
          ))}
          <Item className="mt-8 flex flex-wrap gap-3">
            <Link
              href={about.primary.href}
              className="bg-linear-to-r from-[#7c3aed] to-[#c026d3] group inline-flex min-h-12 items-center gap-2 rounded-xl px-6 font-semibold text-white transition-transform motion-safe:hover:-translate-y-0.5"
            >
              {about.primary.label}
              <Icon
                name="arrowRight"
                className="size-5 transition-transform motion-safe:group-hover:translate-x-1"
              />
            </Link>
            <Link
              href={about.secondary.href}
              className="inline-flex min-h-12 items-center rounded-xl border border-[#a78bfa]/60 px-6 font-semibold transition-colors hover:bg-white/5"
            >
              {about.secondary.label}
            </Link>
          </Item>
        </div>
        <Item>
          <div className="overflow-hidden rounded-3xl border border-white/10 shadow-[0_30px_80px_-30px_rgb(168_85_247/0.6)]">
            <ImageSlot
              src={about.image}
              alt={about.imageAlt}
              width={1200}
              height={900}
              icon="users"
            />
          </div>
        </Item>
      </Reveal>
    </section>
  );
}
