'use client';

import { useEffect, useRef } from 'react';

const SMALL_SCREEN = 640;

function draw(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, seconds: number) {
  const ratio = Math.min(window.devicePixelRatio, 2);
  const width = canvas.width / ratio;
  const height = canvas.height / ratio;
  const small = width < SMALL_SCREEN;
  const lines = small ? 14 : 30;
  const step = small ? 14 : 10;
  // No celular cabe menos onda; sem isto a fita viraria um zigue-zague.
  const waves = small ? 1.2 : 2;

  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);

  const gradient = context.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(0.35, '#f5b8d8');
  gradient.addColorStop(0.65, '#b9a2ff');
  gradient.addColorStop(0.85, '#f3dcff');
  gradient.addColorStop(1, '#ffd9b0');
  context.strokeStyle = gradient;
  context.lineWidth = 1;

  for (let line = 0; line < lines; line++) {
    const position = line / (lines - 1) - 0.5;
    context.globalAlpha = 0.18 + 0.5 * (position + 0.5) ** 2;
    context.beginPath();
    for (let x = 0; x <= width + step; x += step) {
      const angle = (x / width) * Math.PI * 2 * waves;
      const center =
        Math.sin(angle - seconds * 0.45) * 0.2 + Math.sin(angle * 0.55 + seconds * 0.3) * 0.11;
      // A largura passa por zero e troca de sinal: é isso que faz a fita se torcer.
      const twist = Math.sin(angle * 0.8 + seconds * 0.35 + 0.6) * 0.34;
      context.lineTo(x, height * (0.5 + center + position * twist));
    }
    context.stroke();
  }
}

/** Fita de linhas finas. Parada fora da tela e com `prefers-reduced-motion`. */
export function WaveRibbon({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let visible = false;
    let last = 0;
    let seconds = 0;

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const elapsed = now - last;
      // No celular, metade dos quadros.
      if (canvas.clientWidth < SMALL_SCREEN && elapsed < 30) return;
      last = now;
      seconds += Math.min(elapsed, 50) / 1000;
      draw(canvas, context, seconds);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      if (visible && !reduced.matches) frame = requestAnimationFrame(loop);
    };

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      draw(canvas, context, seconds);
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      update();
    });

    resize.observe(canvas);
    intersection.observe(canvas);
    reduced.addEventListener('change', update);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      reduced.removeEventListener('change', update);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`block w-full ${className}`} />;
}
