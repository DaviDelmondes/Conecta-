'use client';

import { parseHundredths } from '@conectae/shared';
import { useState, type SubmitEvent } from 'react';
import { z } from 'zod';

const text = (message: string, max = 2_000) =>
  z.string(message).trim().min(1, message).max(max, `Use no máximo ${max} caracteres.`);

/** Valor digitado em reais ("1.250,50") convertido em centavos inteiros. */
export const money = z.string().transform((value, ctx) => {
  const cents = parseHundredths(value);
  if (cents !== null && cents > 0) return cents;
  ctx.addIssue({ code: 'custom', message: 'Informe um valor como 250 ou 250,00.' });
  return z.NEVER;
});

export const required = text;

export const termsSchema = z.object({
  priceCents: money,
  leadTimeDays: z.coerce
    .number('Informe o prazo em dias.')
    .int('Use dias inteiros.')
    .min(1, 'Informe pelo menos 1 dia.')
    .max(365, 'Informe no máximo 365 dias.'),
  scope: text('Descreva o que está incluído.'),
});

/**
 * Liga um formulário nativo a um schema zod. Campos listados em `multiple` chegam como array.
 * `onValid` devolve true quando o formulário deve ser limpo.
 */
export function useForm<S extends z.ZodType>(
  schema: S,
  onValid: (data: z.output<S>, submitter: string | null) => boolean | void,
  multiple: string[] = [],
) {
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = {
      ...Object.fromEntries(data),
      ...Object.fromEntries(multiple.map((name) => [name, data.getAll(name)])),
    };
    const result = schema.safeParse(values);
    if (!result.success) {
      const next: Record<string, string> = {};
      for (const issue of result.error.issues) next[String(issue.path[0])] ??= issue.message;
      setErrors(next);
      const fields = [...form.querySelectorAll<HTMLInputElement>('[name]')];
      fields.find((field) => next[field.name])?.focus();
      return;
    }
    setErrors({});
    const submitter = event.nativeEvent.submitter;
    const value = submitter instanceof HTMLButtonElement ? submitter.value : null;
    if (onValid(result.data, value)) form.reset();
  }

  return { errors, formProps: { onSubmit, noValidate: true } };
}

export const fileNames = z
  .array(z.unknown())
  .transform((files) =>
    files.flatMap((file) => (file instanceof File && file.name ? [file.name] : [])),
  );
