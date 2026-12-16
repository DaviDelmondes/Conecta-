'use client';

import { formatCents, type ServiceMode } from '@conectae/shared';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { z } from 'zod';
import { Button, Choice, FieldGroup, Input, PageHeader, Textarea } from '@/components/ui';
import { createOrder } from '@/lib/demo/domain';
import { newId, run, usePanel } from '@/lib/demo/store';
import { modeLabels } from '@/lib/labels';
import { fileNames, required, useForm } from '@/lib/use-form';
import { useQuery } from '@/lib/use-query';

const DIAGNOSIS = 'diagnostico';
const address = z.string().trim().max(200).default('');

const schema = z
  .object({
    service: required('Escolha um serviço.'),
    title: z.string().trim().max(120).default(''),
    description: required('Conte o que precisa.'),
    addonIds: z.array(z.string()),
    mode: z.enum(['REMOTE', 'ONSITE']),
    street: address,
    district: address,
    city: address,
    photos: fileNames,
    preferredTimes: required('Diga quais dias e horários são bons.', 300),
    accessAuthorized: z.literal('on', 'Precisamos da sua autorização para atender.'),
    backupNoticeAccepted: z.literal('on', 'Confirme que leu o aviso de backup.'),
  })
  .superRefine((data, ctx) => {
    const need = (path: 'title' | 'street' | 'district' | 'city', message: string) => {
      if (!data[path]) ctx.addIssue({ code: 'custom', path: [path], message });
    };
    if (data.service === DIAGNOSIS) need('title', 'Resuma o problema.');
    if (data.mode === 'ONSITE') {
      need('street', 'Informe rua e número.');
      need('district', 'Informe o bairro.');
      need('city', 'Informe a cidade.');
    }
  });

export default function NewOrderPage() {
  const router = useRouter();
  const { state } = usePanel();
  const initialTitle = useQuery('titulo');
  const initialService = useQuery('servico');
  const catalog = state.catalog.filter((item) => item.active);
  const [service, setService] = useState(initialTitle ? DIAGNOSIS : initialService);
  const [mode, setMode] = useState<ServiceMode>('ONSITE');
  const [addonIds, setAddonIds] = useState<string[]>([]);

  const item = catalog.find((entry) => entry.id === service);
  const modes: ServiceMode[] = item?.modes ?? ['ONSITE', 'REMOTE'];
  const currentMode = modes.includes(mode) ? mode : (modes[0] ?? 'ONSITE');
  const addons = item?.addons.filter((addon) => addonIds.includes(addon.id)) ?? [];
  const totalCents = [...(item ? [item] : []), ...addons].reduce((n, i) => n + i.priceCents, 0);

  const { errors, formProps } = useForm(
    schema,
    ({ service: chosen, street, district, city, ...data }) => {
      const id = newId();
      const done = run(
        (s, ctx) =>
          createOrder(s, ctx, {
            ...data,
            id,
            catalogItemId: chosen === DIAGNOSIS ? null : chosen,
            address: data.mode === 'ONSITE' ? { street, district, city } : null,
            accessAuthorized: true,
            backupNoticeAccepted: true,
          }),
        chosen === DIAGNOSIS ? 'Pedido enviado' : 'Pedido criado. Falta só o pagamento.',
      );
      if (done) router.push(`/cliente/pedidos/detalhe?id=${id}`);
    },
    ['addonIds', 'photos'],
  );

  const choose = (value: string) => {
    setService(value);
    setAddonIds([]);
  };

  return (
    <>
      <PageHeader
        title="Pedir um serviço"
        back={{ href: '/cliente/pedidos', label: 'meus pedidos' }}
      />
      <form {...formProps} className="max-w-3xl space-y-7">
        <FieldGroup legend="Do que você precisa" error={errors.service}>
          {catalog.map((entry) => (
            <Choice
              key={entry.id}
              type="radio"
              name="service"
              value={entry.id}
              checked={service === entry.id}
              onChange={() => choose(entry.id)}
            >
              <span className="block font-semibold">{entry.name}</span>
              <span className="block text-muted">{entry.description}</span>
              <span className="mt-1 block font-bold">{formatCents(entry.priceCents)}</span>
            </Choice>
          ))}
          <Choice
            type="radio"
            name="service"
            value={DIAGNOSIS}
            checked={service === DIAGNOSIS}
            onChange={() => choose(DIAGNOSIS)}
          >
            <span className="block font-semibold">Outro problema / preciso de diagnóstico</span>
            <span className="block text-muted">Enviamos um orçamento e você decide se aprova.</span>
          </Choice>
        </FieldGroup>

        {item && item.addons.length > 0 && (
          <FieldGroup legend="Adicionais (opcional)">
            {item.addons.map((addon) => (
              <Choice
                key={addon.id}
                name="addonIds"
                value={addon.id}
                checked={addonIds.includes(addon.id)}
                onChange={(event) =>
                  setAddonIds((ids) =>
                    event.target.checked
                      ? [...ids, addon.id]
                      : ids.filter((other) => other !== addon.id),
                  )
                }
              >
                {addon.name} <strong>+ {formatCents(addon.priceCents)}</strong>
              </Choice>
            ))}
          </FieldGroup>
        )}

        {service === DIAGNOSIS && (
          <Input
            label="Resumo do problema"
            name="title"
            defaultValue={initialTitle}
            placeholder="Ex.: notebook muito lento"
            error={errors.title}
          />
        )}
        <Textarea
          label={service === DIAGNOSIS ? 'O que está acontecendo' : 'O que precisamos saber'}
          name="description"
          rows={5}
          error={errors.description}
          hint="Modelo do equipamento, quando começou, o que já tentou. Não inclua senhas."
        />
        <Input
          label="Fotos (opcional)"
          name="photos"
          type="file"
          multiple
          accept="image/*"
          hint="Nesta demonstração, apenas o nome do arquivo é registrado."
        />

        <FieldGroup legend="Como prefere o atendimento">
          {modes.map((value) => (
            <Choice
              key={value}
              type="radio"
              name="mode"
              value={value}
              checked={currentMode === value}
              onChange={() => setMode(value)}
            >
              {modeLabels[value]}
            </Choice>
          ))}
        </FieldGroup>
        {currentMode === 'ONSITE' && (
          <>
            <Input
              label="Rua, número e complemento"
              name="street"
              autoComplete="street-address"
              error={errors.street}
              hint="Só a administração e o técnico que for até você veem o endereço."
            />
            <div className="grid gap-6 sm:grid-cols-2">
              <Input label="Bairro" name="district" error={errors.district} />
              <Input label="Cidade" name="city" autoComplete="address-level2" error={errors.city} />
            </div>
          </>
        )}
        <Input
          label="Dias e horários bons para você"
          name="preferredTimes"
          placeholder="Ex.: terça ou quinta, depois das 14h"
          error={errors.preferredTimes}
          hint="É uma sugestão. Confirmamos o horário depois do pagamento."
        />

        <FieldGroup
          legend="Autorizações"
          error={errors.accessAuthorized ?? errors.backupNoticeAccepted}
        >
          <Choice name="accessAuthorized">
            Autorizo a Conectaê a acessar o equipamento e os dados necessários para este serviço.
          </Choice>
          <Choice name="backupNoticeAccepted">
            Entendi que devo ter uma cópia dos meus arquivos: formatação e reparos podem apagar
            dados.
          </Choice>
        </FieldGroup>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-6">
          {item && (
            <p>
              <span className="text-muted">Total</span>{' '}
              <strong className="font-display text-2xl">{formatCents(totalCents)}</strong>
            </p>
          )}
          <Button type="submit">{item ? 'Aceitar preço e continuar' : 'Pedir orçamento'}</Button>
        </div>
      </form>
    </>
  );
}
