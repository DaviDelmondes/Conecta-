import { CatalogList } from '@/components/catalog-list';
import { pricing } from '@/content/landing';
import { FeatureGrid } from './feature-grid';
import { Item, Reveal } from './reveal';

export function PricingSection() {
  return (
    <section className="theme-dark bg-night">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{pricing.title}</h2>
        <FeatureGrid />
        <Reveal>
          <Item>
            <h2 id="precos" className="mt-20 scroll-mt-8 text-3xl font-bold tracking-tight">
              {pricing.listTitle}
            </h2>
            <p className="mt-2 text-muted">{pricing.listNote}</p>
          </Item>
          <Item>
            <CatalogList />
          </Item>
        </Reveal>
      </div>
    </section>
  );
}
