import { CardCarousel } from './card-carousel';
import type { MiniCard } from '@/content/landing';
import { EqualizerLines } from './equalizer-lines';

export function FeatureCard({
  label,
  title,
  description,
  cards,
}: {
  label: string;
  title: string;
  description: string;
  cards: MiniCard[];
}) {
  return (
    <article className="group/card relative h-full overflow-hidden rounded-3xl border border-white/15 bg-night p-1.5">
      {/* Brilho da borda: forte no alto, some descendo pelas laterais. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-1 z-10 rounded-[1.25rem] border-3 border-[#a02be8] mask-b-from-5% mask-b-to-45% motion-safe:animate-glow"
      />
      <div className="relative flex h-80 items-center overflow-hidden rounded-t-[1.1rem] sm:h-88">
        <EqualizerLines />
        <div className="relative w-full">
          <CardCarousel cards={cards} />
        </div>
      </div>
      <div className="px-6 pb-8 sm:px-8">
        <p className="w-fit bg-linear-to-r from-[#a78bfa] to-[#fb7185] bg-clip-text text-sm font-bold text-transparent">
          {label}
        </p>
        <h3 className="mt-2 text-2xl font-semibold">{title}</h3>
        <p className="mt-2 text-lg text-muted">{description}</p>
      </div>
    </article>
  );
}
