import { Icon } from '@/components/icons';
import { asset } from '@/lib/asset';
import type { CatalogItem, ServiceOrder } from '@/lib/demo/model';
import { fallbackVisual, serviceVisuals } from '@/mocks/client-panel';

/** O pedido guarda o nome do serviço; o visual é achado pelo item do catálogo com esse nome. */
export function visualFor(catalog: CatalogItem[], order: Pick<ServiceOrder, 'title' | 'kind'>) {
  const item = order.kind === 'CATALOG' && catalog.find((entry) => entry.name === order.title);
  return (item && serviceVisuals[item.id]) || fallbackVisual;
}

export function ServiceThumb({
  visual,
  className = 'size-14',
}: {
  visual: { icon: Parameters<typeof Icon>[0]['name']; image: string | null };
  className?: string;
}) {
  if (visual.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- export estático, sem otimizador
      <img src={asset(visual.image)} alt="" className={`${className} rounded-xl object-cover`} />
    );
  }
  return (
    <span
      aria-hidden
      className={`${className} grid shrink-0 place-items-center rounded-xl bg-linear-to-br from-brand-soft to-white text-brand ring-1 ring-brand/10`}
    >
      <Icon name={visual.icon} className="size-1/2" />
    </span>
  );
}
