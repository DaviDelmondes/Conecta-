import { Icon, type IconName } from '@/components/icons';
import { asset } from '@/lib/asset';

/**
 * Foto com carregamento tardio, ou um placeholder com o tamanho recomendado enquanto não
 * houver a imagem real.
 */
export function ImageSlot({
  src,
  alt,
  width,
  height,
  icon = 'image',
  className = '',
}: {
  src: string | null;
  alt: string;
  width: number;
  height: number;
  icon?: IconName;
  className?: string;
}) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- export estático, sem otimizador do Next
      <img
        src={asset(src)}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className={`h-auto w-full object-cover ${className}`}
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={`${alt} (imagem provisória)`}
      style={{ aspectRatio: `${width} / ${height}` }}
      className={`grid w-full place-items-center bg-[linear-gradient(135deg,#2a0f5c,#12062c_55%,#3b0a45)] ${className}`}
    >
      <span className="flex flex-col items-center gap-2 text-white/55">
        <Icon name={icon} className="size-10" />
        <span className="text-xs font-medium">
          Foto {width}×{height}
        </span>
      </span>
    </div>
  );
}
