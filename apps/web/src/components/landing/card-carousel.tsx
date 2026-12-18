import type { MiniCard } from '@/content/landing';

const bars = [60, 90, 45, 70, 55, 100];
const MIN_CARDS = 6;
const SECONDS_PER_CARD = 4;

function Track({ cards, dimmed = false }: { cards: MiniCard[]; dimmed?: boolean }) {
  return (
    <ul
      className="flex w-max items-center motion-safe:animate-marquee group-hover/card:[animation-play-state:paused]"
      style={{ animationDuration: `${(cards.length / 2) * SECONDS_PER_CARD}s` }}
    >
      {cards.map((card, index) => (
        <li key={index} className="shrink-0 pr-3">
          <div
            className={`flex h-44 w-42 flex-col rounded-2xl p-4 ${
              dimmed ? 'bg-[#22242e] text-white/35' : 'bg-white text-[#14161d]'
            }`}
          >
            <div className="flex min-h-13 items-start justify-between gap-2 border-b border-current/15 pb-2">
              <span className="line-clamp-2 text-sm leading-tight font-semibold">{card.title}</span>
              <svg viewBox="0 0 20 20" className="size-5 shrink-0" aria-hidden>
                <circle cx="10" cy="10" r="10" fill="currentColor" opacity="0.14" />
                <path
                  d="m6.5 10.2 2.4 2.3 4.6-4.8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="mt-auto font-display text-2xl font-bold whitespace-nowrap">
              {card.value}
            </span>
            <span className="mt-1 flex items-end justify-between gap-2 text-sm">
              {card.caption}
              <span
                className={`flex h-5 items-end gap-0.5 ${dimmed ? 'opacity-30 grayscale' : ''}`}
              >
                {bars.map((height, bar) => (
                  <span
                    key={bar}
                    className="w-1 rounded-full"
                    style={{
                      height: `${height}%`,
                      background: `color-mix(in oklab, #7c3aed, #e11d48 ${bar * 20}%)`,
                    }}
                  />
                ))}
              </span>
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Carrossel decorativo em loop. São duas faixas iguais e sincronizadas: a apagada por baixo
 * e a branca por cima, recortada à esquerda por uma máscara.
 */
export function CardCarousel({ cards }: { cards: MiniCard[] }) {
  if (cards.length === 0) return null;
  // Repete até passar da largura do card e duplica, para o loop de -50% não ter emenda.
  const times = Math.ceil(MIN_CARDS / cards.length);
  const half = Array.from({ length: times }, () => cards).flat();
  const loop = [...half, ...half];
  return (
    <div aria-hidden className="relative overflow-hidden">
      <div className="mask-r-from-30% mask-r-to-45% mask-l-from-80%">
        <Track cards={loop} dimmed />
      </div>
      <div className="absolute inset-0 mask-l-from-68% mask-l-to-76%">
        <Track cards={loop} />
      </div>
    </div>
  );
}
