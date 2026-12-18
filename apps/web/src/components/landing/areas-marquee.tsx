import { Icon } from '@/components/icons';
import { areas } from '@/content/landing';

/** Faixa de áreas com rolagem infinita: duas cópias iguais e translateX(-50%). */
export function AreasMarquee() {
  const loop = [...areas, ...areas];
  return (
    <section aria-label="Áreas em que atuamos" className="border-y border-white/10 bg-black py-8">
      <ul className="sr-only">
        {areas.map((area) => (
          <li key={area.label}>{area.label}</li>
        ))}
      </ul>
      <div aria-hidden className="group overflow-hidden mask-x-from-85% mask-x-to-100%">
        <div
          className="flex w-max motion-safe:animate-marquee group-hover:[animation-play-state:paused]"
          style={{ animationDuration: '40s' }}
        >
          {loop.map((area, index) => (
            <span
              key={index}
              className="mx-8 flex items-center gap-3 font-display text-xl font-semibold whitespace-nowrap text-white/75 sm:mx-12 sm:text-2xl"
            >
              <Icon name={area.icon} className="size-7 text-[#c4b5fd]" />
              {area.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
