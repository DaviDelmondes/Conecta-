'use client';

import type { Role } from '@conectae/shared';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { Button, Input, PageHeader } from '@/components/ui';
import { notify, signInAs, useDemo } from '@/lib/demo/store';
import { professionalLabels, roleLabels } from '@/lib/labels';
import { required, useForm } from '@/lib/use-form';

const homes: Record<Role, string> = {
  CLIENT: '/cliente',
  PROFESSIONAL: '/profissional',
  ADMIN: '/admin',
};

export default function SignInPage() {
  const router = useRouter();
  const { state } = useDemo();
  const { errors, formProps } = useForm(
    z.object({
      email: z.email('Informe um e-mail válido.'),
      password: required('Informe sua senha.', 200),
    }),
    () => notify('O login com senha ainda não funciona. Use um acesso de exemplo.', 'danger'),
  );

  return (
    <>
      <PageHeader title="Entrar" />
      <form {...formProps} className="space-y-4">
        <Input label="E-mail" name="email" type="email" autoComplete="email" error={errors.email} />
        <Input
          label="Senha"
          name="password"
          type="password"
          autoComplete="current-password"
          error={errors.password}
        />
        <Button type="submit" className="w-full">
          Entrar
        </Button>
      </form>
      <p className="mt-4 text-muted">
        Ainda não tem conta?{' '}
        <Link href="/cadastro" className="font-semibold text-brand underline">
          Criar conta de cliente
        </Link>
      </p>

      <h2 className="mt-12 text-xl font-semibold">Acessos de exemplo</h2>
      <p className="mt-1 text-muted">
        Para ver os dois lados de uma negociação, abra cada acesso em uma aba.
      </p>
      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line">
        {state.users.map((user) => {
          const status = state.professionals.find((item) => item.userId === user.id)?.status;
          if (status === 'INVITED') return null;
          return (
            <li key={user.id}>
              <button
                type="button"
                className="flex w-full flex-wrap items-center justify-between gap-x-4 px-5 py-3.5 text-left hover:bg-mist"
                onClick={() => {
                  signInAs(user.id);
                  router.push(homes[user.role]);
                }}
              >
                <span className="font-semibold">{user.companyName ?? user.name}</span>
                <span className="text-muted">
                  {roleLabels[user.role]}
                  {status && status !== 'APPROVED' && `, ${professionalLabels[status].text}`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
