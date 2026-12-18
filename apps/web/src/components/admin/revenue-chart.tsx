'use client';

import { formatCents } from '@conectae/shared';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { RevenuePoint } from '@/lib/demo/admin-queries';

// A largura acompanha o contêiner, para o texto dos eixos não encolher no celular.
const HEIGHT = 260;
const PAD = { top: 16, right: 12, bottom: 28, left: 56 };
const COLOR = '#8b5cf6'; // validado contra a superfície escura (contraste ≥ 3:1)

const compact = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumFractionDigits: 1,
});
const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', timeZone: 'UTC' });
const dayMonth = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'UTC',
});
const asDate = (day: string) => new Date(`${day}T12:00:00Z`);

/** Escala "redonda" para o eixo Y: 4 divisões em 1, 2, 2,5 ou 5 × 10ⁿ reais. */
function niceMax(cents: number) {
  if (cents <= 0) return 100_00;
  const raw = cents / 4;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * magnitude).find((n) => n >= raw)!;
  return step * 4;
}

/** Curva monotônica (Fritsch–Carlson): suave, sem passar abaixo de zero nem inventar picos. */
function monotonePath(points: [number, number][]) {
  if (points.length < 2) return '';
  const n = points.length;
  const dx = points.slice(1).map((p, i) => p[0] - points[i]![0]);
  const slope = points.slice(1).map((p, i) => (p[1] - points[i]![1]) / dx[i]!);
  const tangents = points.map((_, i) => {
    if (i === 0) return slope[0]!;
    if (i === n - 1) return slope[n - 2]!;
    const a = slope[i - 1]!;
    const b = slope[i]!;
    return a * b <= 0
      ? 0
      : (3 * (dx[i - 1]! + dx[i]!)) /
          ((2 * dx[i]! + dx[i - 1]!) / a + (dx[i]! + 2 * dx[i - 1]!) / b);
  });
  let d = `M${points[0]![0]},${points[0]![1]}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = points[i]!;
    const [x1, y1] = points[i + 1]!;
    const h = dx[i]! / 3;
    d += ` C${x0 + h},${y0 + h * tangents[i]!} ${x1 - h},${y1 - h * tangents[i + 1]!} ${x1},${y1}`;
  }
  return d;
}

export function RevenueChart({ data, weekly }: { data: RevenuePoint[]; weekly: boolean }) {
  const [active, setActive] = useState<number | null>(null);
  const [width, setWidth] = useState(640);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.max(280, Math.round(entry.contentRect.width)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const gradientId = useId();
  const max = niceMax(Math.max(...data.map((point) => point.cents)));
  const innerWidth = width - PAD.left - PAD.right;
  const innerHeight = HEIGHT - PAD.top - PAD.bottom;
  const x = (index: number) =>
    PAD.left + (data.length === 1 ? innerWidth / 2 : (index / (data.length - 1)) * innerWidth);
  const y = (cents: number) => PAD.top + innerHeight - (cents / max) * innerHeight;
  const points = data.map((point, index): [number, number] => [x(index), y(point.cents)]);
  const line = monotonePath(points);
  const area = `${line} L${x(data.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;
  const ticks = [0, 1, 2, 3, 4].map((step) => (max / 4) * step);
  const labelEvery = Math.max(1, Math.ceil(data.length / Math.floor(width / 70)));
  const label = (day: string) =>
    data.length <= 7 ? weekday.format(asDate(day)).replace('.', '') : dayMonth.format(asDate(day));
  const describe = (point: RevenuePoint) =>
    `${weekly ? 'Semana de' : ''} ${dayMonth.format(asDate(point.day))}`.trim();

  function pick(event: PointerEvent<SVGRectElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - box.left) / box.width;
    setActive(Math.round(ratio * (data.length - 1)));
  }

  function onKey(event: KeyboardEvent) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    setActive((current) =>
      Math.min(
        data.length - 1,
        Math.max(0, (current ?? data.length - 1) + (current === null ? 0 : delta)),
      ),
    );
  }

  const current = active === null ? null : data[active];
  const total = data.reduce((sum, point) => sum + point.cents, 0);

  return (
    <div>
      <div
        tabIndex={0}
        role="group"
        aria-label={`Receita no período: ${formatCents(total)}. Use as setas para ver cada ${weekly ? 'semana' : 'dia'}.`}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        ref={box}
        className="relative rounded-xl"
      >
        <svg viewBox={`0 0 ${width} ${HEIGHT}`} className="block h-auto w-full" aria-hidden>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={COLOR} stopOpacity="0.45" />
              <stop offset="1" stopColor={COLOR} stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={PAD.left}
                x2={width - PAD.right}
                y1={y(tick)}
                y2={y(tick)}
                stroke="currentColor"
                className="text-line"
                strokeDasharray={tick ? '3 5' : undefined}
              />
              <text
                x={PAD.left - 10}
                y={y(tick)}
                dy="0.32em"
                textAnchor="end"
                className="fill-muted text-[11px]"
              >
                {compact.format(tick / 100)}
              </text>
            </g>
          ))}
          {data.map((point, index) =>
            // O último dia sempre aparece; o rótulo vizinho sai para não encostar nele.
            (index % labelEvery === 0 && data.length - 1 - index >= labelEvery / 2) ||
            index === data.length - 1 ? (
              <text
                key={point.day}
                x={x(index)}
                y={HEIGHT - 8}
                textAnchor={index === 0 ? 'start' : index === data.length - 1 ? 'end' : 'middle'}
                className="fill-muted text-[11px]"
              >
                {label(point.day)}
              </text>
            ) : null,
          )}
          <path d={area} fill={`url(#${gradientId})`} />
          <path d={line} fill="none" stroke={COLOR} strokeWidth="2" strokeLinejoin="round" />
          {current && active !== null && (
            <g>
              <line
                x1={x(active)}
                x2={x(active)}
                y1={PAD.top}
                y2={y(0)}
                stroke="currentColor"
                className="text-muted"
                strokeWidth="1"
              />
              <circle
                cx={x(active)}
                cy={y(current.cents)}
                r="5"
                fill={COLOR}
                stroke="var(--color-surface)"
                strokeWidth="2"
              />
            </g>
          )}
          {/* Área de captura maior que a linha: o leitor mira o dia, não o traço. */}
          <rect
            x={PAD.left}
            y={PAD.top}
            width={innerWidth}
            height={innerHeight}
            fill="transparent"
            onPointerMove={pick}
            onPointerLeave={() => setActive(null)}
          />
        </svg>
        {current && active !== null && (
          <div
            role="status"
            className="pointer-events-none absolute top-2 rounded-xl border border-line bg-mist px-3 py-2 text-sm shadow-card"
            style={{
              left: `${(x(active) / width) * 100}%`,
              transform: `translateX(${active > data.length / 2 ? '-105%' : '5%'})`,
            }}
          >
            <strong className="block text-base tabular-nums">{formatCents(current.cents)}</strong>
            <span className="text-muted">{describe(current)}</span>
          </div>
        )}
      </div>
      <details className="mt-3 text-sm">
        <summary className="font-semibold text-brand">Ver como tabela</summary>
        <div className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-line">
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-mist text-muted">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {weekly ? 'Semana de' : 'Dia'}
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  Receita
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.map((point) => (
                <tr key={point.day}>
                  <td className="px-3 py-1.5">{dayMonth.format(asDate(point.day))}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums">
                    {formatCents(point.cents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
