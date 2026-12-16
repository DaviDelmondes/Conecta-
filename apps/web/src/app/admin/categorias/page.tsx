'use client';

import { formatRate, parseHundredths } from '@conectae/shared';
import type { SubmitEvent } from 'react';
import { z } from 'zod';
import { Badge, Button, Input, Notice, PageHeader, Section, Table } from '@/components/ui';
import { addCategory, setCommission, toggleCategory } from '@/lib/demo/domain';
import { notify, run, usePanel } from '@/lib/demo/store';
import { required, useForm } from '@/lib/use-form';

function RateForm({
  label,
  categoryId,
  rateBps,
}: {
  label: string;
  categoryId: string | null;
  rateBps: number | null;
}) {
  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = String(new FormData(event.currentTarget).get('rate')).trim();
    // Campo vazio numa categoria significa "usar a comissão global".
    const value = text === '' && categoryId !== null ? null : parseHundredths(text);
    if (value === null && text !== '') {
      notify('Informe um percentual como 10 ou 12,5.', 'danger');
      return;
    }
    run((s, ctx) => setCommission(s, ctx, categoryId, value), 'Comissão alterada');
  }
  return (
    <form onSubmit={onSubmit} className="flex items-center gap-2">
      <input
        key={rateBps}
        name="rate"
        aria-label={label}
        inputMode="decimal"
        defaultValue={rateBps === null ? '' : formatRate(rateBps).replace('%', '')}
        placeholder="Global"
        className="w-24 rounded-lg border border-[#8fa39a] px-3 py-2"
      />
      <span aria-hidden>%</span>
      <Button type="submit" variant="secondary">
        Salvar
      </Button>
    </form>
  );
}

export default function CategoriesPage() {
  const { state } = usePanel();
  const { errors, formProps } = useForm(
    z.object({
      name: required('Informe o nome.', 80),
      description: required('Descreva em poucas palavras.', 160),
    }),
    (data) => run((s, ctx) => addCategory(s, ctx, data), 'Categoria criada'),
  );
  return (
    <>
      <PageHeader title="Categorias e comissões" />
      <div className="space-y-8">
        <Notice>
          Na Fase 1, só a categoria de TI fica aberta aos clientes. A comissão de 10% é um exemplo:
          o percentual real ainda precisa ser definido.
        </Notice>
        <Section title="Comissão global">
          <p className="mb-4 text-muted">
            Vale para as categorias sem comissão própria. Contratações já aceitas não mudam.
          </p>
          <RateForm label="Comissão global" categoryId={null} rateBps={state.globalCommissionBps} />
        </Section>
        <Table head={['Categoria', 'Comissão própria', 'Situação', 'Ação']}>
          {state.categories.map((category) => (
            <tr key={category.id}>
              <td className="min-w-56">
                <span className="font-semibold">{category.name}</span>
                <span className="block text-muted">{category.description}</span>
              </td>
              <td>
                <RateForm
                  label={`Comissão de ${category.name}`}
                  categoryId={category.id}
                  rateBps={category.commissionBps}
                />
              </td>
              <td>
                <Badge
                  label={
                    category.active
                      ? { text: 'Ativa', tone: 'success' }
                      : { text: 'Inativa', tone: 'neutral' }
                  }
                />
              </td>
              <td>
                <Button
                  variant="secondary"
                  onClick={() =>
                    run((s, ctx) => toggleCategory(s, ctx, category.id), 'Categoria alterada')
                  }
                >
                  {category.active ? 'Desativar' : 'Ativar'}
                </Button>
              </td>
            </tr>
          ))}
        </Table>
        <Section title="Nova categoria">
          <form {...formProps} className="max-w-xl space-y-4">
            <Input label="Nome" name="name" error={errors.name} />
            <Input label="Descrição" name="description" error={errors.description} />
            <Button type="submit">Criar categoria</Button>
          </form>
        </Section>
      </div>
    </>
  );
}
