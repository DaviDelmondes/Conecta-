'use client';

import { formatCents } from '@conectae/shared';
import { z } from 'zod';
import {
  Badge,
  Button,
  Choice,
  FieldGroup,
  Input,
  PageHeader,
  Section,
  Textarea,
} from '@/components/ui';
import {
  addCatalogAddon,
  addCatalogItem,
  setCatalogPrice,
  toggleCatalogItem,
} from '@/lib/demo/domain';
import type { CatalogItem } from '@/lib/demo/model';
import { run, usePanel } from '@/lib/demo/store';
import { modeLabels } from '@/lib/labels';
import { money, required, useForm } from '@/lib/use-form';

function ItemCard({ item }: { item: CatalogItem }) {
  const price = `price-${item.id}`;
  const addonName = `addon-${item.id}`;
  const addonPrice = `addonPrice-${item.id}`;
  const priceForm = useForm(z.object({ [price]: money }), (data) =>
    run((s, ctx) => setCatalogPrice(s, ctx, item.id, data[price] ?? 0), 'Preço alterado'),
  );
  const addonForm = useForm(
    z.object({ [addonName]: required('Dê um nome ao adicional.', 120) }).extend({
      [addonPrice]: money,
    }),
    (data) =>
      run(
        (s, ctx) =>
          addCatalogAddon(s, ctx, {
            itemId: item.id,
            name: String(data[addonName]),
            priceCents: Number(data[addonPrice]),
          }),
        'Adicional criado',
      ),
  );
  return (
    <li className="rounded-xl border border-line p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="flex flex-wrap items-center gap-3 text-xl font-semibold">
            {item.name}
            <Badge
              label={
                item.active
                  ? { text: 'Ativo', tone: 'success' }
                  : { text: 'Inativo', tone: 'neutral' }
              }
            />
          </h2>
          <p className="mt-1 text-muted">
            {item.description} {item.modes.map((mode) => modeLabels[mode]).join(' ou ')}.
          </p>
        </div>
        <p className="font-display text-2xl font-bold">{formatCents(item.priceCents)}</p>
      </div>
      {item.addons.length > 0 && (
        <ul className="mt-3">
          {item.addons.map((addon) => (
            <li key={addon.id}>
              {addon.name}, <strong>+ {formatCents(addon.priceCents)}</strong>
            </li>
          ))}
        </ul>
      )}
      <details className="mt-4">
        <summary className="font-medium text-brand">Editar</summary>
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <form {...priceForm.formProps} className="space-y-3">
            <Input
              label="Novo preço (R$)"
              name={price}
              inputMode="decimal"
              error={priceForm.errors[price]}
              hint="Pedidos já feitos mantêm o preço aceito."
            />
            <Button type="submit" variant="secondary">
              Alterar preço
            </Button>
          </form>
          <form {...addonForm.formProps} className="space-y-3">
            <Input label="Novo adicional" name={addonName} error={addonForm.errors[addonName]} />
            <Input
              label="Valor do adicional (R$)"
              name={addonPrice}
              inputMode="decimal"
              error={addonForm.errors[addonPrice]}
            />
            <Button type="submit" variant="secondary">
              Criar adicional
            </Button>
          </form>
        </div>
        <Button
          className="mt-5"
          variant={item.active ? 'danger' : 'secondary'}
          onClick={() => run((s, ctx) => toggleCatalogItem(s, ctx, item.id), 'Serviço alterado')}
        >
          {item.active ? 'Desativar serviço' : 'Ativar serviço'}
        </Button>
      </details>
    </li>
  );
}

const schema = z.object({
  name: required('Dê um nome ao serviço.', 120),
  description: required('Diga o que está incluído.', 500),
  priceCents: money,
  modes: z.array(z.enum(['ONSITE', 'REMOTE'])).min(1, 'Escolha pelo menos uma forma.'),
  checklist: z.string().transform((value) =>
    value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean),
  ),
});

export default function CatalogPage() {
  const { state } = usePanel();
  const { errors, formProps } = useForm(
    schema,
    (data) => run((s, ctx) => addCatalogItem(s, ctx, data), 'Serviço criado'),
    ['modes'],
  );
  return (
    <>
      <PageHeader
        title="Catálogo e preços"
        description="Itens e preços de exemplo, até a lista real ser definida."
      />
      <div className="max-w-4xl space-y-8">
        <ul className="space-y-4">
          {state.catalog.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </ul>
        <Section title="Novo serviço">
          <form {...formProps} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
              <Input label="Nome" name="name" error={errors.name} />
              <Input
                label="Preço (R$)"
                name="priceCents"
                inputMode="decimal"
                error={errors.priceCents}
              />
            </div>
            <Textarea
              label="O que está incluído"
              name="description"
              rows={2}
              error={errors.description}
            />
            <FieldGroup legend="Formas de atendimento" error={errors.modes}>
              {(['ONSITE', 'REMOTE'] as const).map((mode) => (
                <Choice key={mode} name="modes" value={mode}>
                  {modeLabels[mode]}
                </Choice>
              ))}
            </FieldGroup>
            <Textarea
              label="Checklist do técnico (opcional)"
              name="checklist"
              hint="Um item por linha."
            />
            <Button type="submit">Criar serviço</Button>
          </form>
        </Section>
      </div>
    </>
  );
}
