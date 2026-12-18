'use client';

import type { PersonType } from '@conectae/shared';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { z } from 'zod';
import { Button, Choice, FieldGroup, Input, PageHeader } from '@/components/ui';
import { registerClient } from '@/lib/demo/domain';
import { newId, run, signInAs } from '@/lib/demo/store';
import { required, useForm } from '@/lib/use-form';

const schema = z
  .object({
    personType: z.enum(['INDIVIDUAL', 'COMPANY']),
    companyName: z.string().trim().max(120).optional(),
    name: required('Informe seu nome.', 120),
    email: z.email('Informe um e-mail válido.'),
    password: z.string().min(8, 'Use pelo menos 8 caracteres.').max(200),
  })
  .refine((data) => data.personType === 'INDIVIDUAL' || data.companyName, {
    path: ['companyName'],
    message: 'Informe o nome da empresa.',
  });

export default function SignUpPage() {
  const router = useRouter();
  const [personType, setPersonType] = useState<PersonType>('INDIVIDUAL');
  const { errors, formProps } = useForm(schema, ({ name, email, companyName, ...data }) => {
    const id = newId();
    // A senha é só validada: a demonstração não a guarda.
    const done = run(
      (s) =>
        registerClient(s, {
          id,
          name,
          email,
          personType: data.personType,
          createdAt: new Date().toISOString(),
          ...(data.personType === 'COMPANY' && { companyName }),
        }),
      'Conta criada',
    );
    if (done) {
      signInAs(id);
      router.push('/cliente');
    }
  });

  return (
    <>
      <PageHeader
        title="Criar conta de cliente"
        description="Para pedir serviços, pagar e acompanhar os atendimentos."
      />
      <form {...formProps} className="space-y-5">
        <FieldGroup legend="A conta é para">
          {(['INDIVIDUAL', 'COMPANY'] as const).map((value) => (
            <Choice
              key={value}
              type="radio"
              name="personType"
              value={value}
              checked={personType === value}
              onChange={() => setPersonType(value)}
            >
              {value === 'INDIVIDUAL' ? 'Mim (pessoa física)' : 'Minha empresa (PJ)'}
            </Choice>
          ))}
        </FieldGroup>
        {personType === 'COMPANY' && (
          <Input
            label="Nome da empresa"
            name="companyName"
            autoComplete="organization"
            error={errors.companyName}
          />
        )}
        <Input label="Seu nome" name="name" autoComplete="name" error={errors.name} />
        <Input label="E-mail" name="email" type="email" autoComplete="email" error={errors.email} />
        <Input
          label="Senha"
          name="password"
          type="password"
          autoComplete="new-password"
          error={errors.password}
          hint="Pelo menos 8 caracteres. Nesta demonstração, a senha não é guardada."
        />
        <Button type="submit" className="w-full">
          Criar conta
        </Button>
      </form>
    </>
  );
}
