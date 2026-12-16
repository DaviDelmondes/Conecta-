'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { z } from 'zod';
import { Button, Choice, FieldGroup, Input, PageHeader, Select, Textarea } from '@/components/ui';
import { createRequest } from '@/lib/demo/domain';
import { newId, run, usePanel } from '@/lib/demo/store';
import { fileNames, required, useForm } from '@/lib/use-form';

const schema = z
  .object({
    title: required('Dê um título para o pedido.', 120),
    description: required('Descreva o que está acontecendo.'),
    categoryId: required('Escolha uma categoria.'),
    mode: z.enum(['REMOTE', 'ONSITE']),
    // Só no atendimento presencial: no remoto não há motivo para guardar o endereço.
    street: z.string().trim().max(200).default(''),
    district: required('Informe o bairro.', 80),
    city: required('Informe a cidade.', 80),
    attachments: fileNames,
  })
  .refine((data) => data.mode === 'REMOTE' || data.street, {
    path: ['street'],
    message: 'Informe rua e número.',
  });

function NewRequestForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { state } = usePanel();
  const categories = state.categories.filter((item) => item.active);
  const [onsite, setOnsite] = useState(true);
  const { errors, formProps } = useForm(
    schema,
    ({ street, district, city, ...data }, submitter) => {
      const id = newId();
      const publish = submitter !== 'draft';
      const done = run(
        (s, ctx) =>
          createRequest(s, ctx, { ...data, id, address: { street, district, city }, publish }),
        publish ? 'Solicitação publicada' : 'Rascunho salvo',
      );
      if (done) router.push(`/cliente/solicitacoes/detalhe?id=${id}`);
    },
    ['attachments'],
  );

  return (
    <form {...formProps} className="max-w-2xl space-y-6">
      <Input
        label="Título"
        name="title"
        defaultValue={params.get('titulo') ?? ''}
        placeholder="Ex.: notebook muito lento"
        error={errors.title}
      />
      {categories.length === 1 ? (
        <input type="hidden" name="categoryId" value={categories[0]?.id} />
      ) : (
        <Select label="Categoria" name="categoryId" defaultValue="" error={errors.categoryId}>
          <option value="" disabled>
            Escolha uma categoria
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
      )}
      <Textarea
        label="O que está acontecendo"
        name="description"
        rows={5}
        error={errors.description}
        hint="Quando começou, modelo do equipamento e o que já tentou. Não inclua senhas nem endereço."
      />
      <FieldGroup legend="Onde prefere o atendimento">
        <Choice
          type="radio"
          name="mode"
          value="ONSITE"
          checked={onsite}
          onChange={() => setOnsite(true)}
        >
          No meu endereço
        </Choice>
        <Choice
          type="radio"
          name="mode"
          value="REMOTE"
          checked={!onsite}
          onChange={() => setOnsite(false)}
        >
          Remoto
        </Choice>
      </FieldGroup>
      {onsite && (
        <Input
          label="Rua, número e complemento"
          name="street"
          autoComplete="street-address"
          error={errors.street}
          hint="Só o profissional contratado vê, e apenas depois do pagamento."
        />
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <Input label="Bairro" name="district" error={errors.district} />
        <Input label="Cidade" name="city" autoComplete="address-level2" error={errors.city} />
      </div>
      <Input
        label="Fotos ou arquivos (opcional)"
        name="attachments"
        type="file"
        multiple
        accept=".pdf,image/*"
        hint="Nesta demonstração, apenas o nome do arquivo é registrado."
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" value="publish">
          Publicar e receber propostas
        </Button>
        <Button type="submit" value="draft" variant="secondary">
          Salvar rascunho
        </Button>
      </div>
    </form>
  );
}

export default function NewRequestPage() {
  return (
    <>
      <PageHeader
        title="Pedir um serviço"
        back={{ href: '/cliente/solicitacoes', label: 'solicitações' }}
        description="Quanto mais detalhes, mais precisas as propostas."
      />
      <Suspense>
        <NewRequestForm />
      </Suspense>
    </>
  );
}
