'use client';

import Link from 'next/link';
import { useState } from 'react';
import { z } from 'zod';
import { Button, Input } from '@/components/ui';
import { requestPasswordReset } from '@/lib/auth';
import { useForm } from '@/lib/use-form';

const schema = z.object({ email: z.email('Informe um e-mail válido.') });

export default function PasswordResetPage() {
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const { errors, formProps } = useForm(schema, ({ email }) => {
    setPending(true);
    void requestPasswordReset(email).then(() => setSent(true));
  });

  return (
    <>
      <h2 className="text-2xl font-bold tracking-tight">Recuperar senha</h2>
      {sent ? (
        <p role="status" className="mt-4 rounded-xl bg-brand-soft px-4 py-3">
          Se houver uma conta com esse e-mail, você vai receber um link para criar uma nova senha.
          Nesta demonstração, nenhum e-mail é enviado.
        </p>
      ) : (
        <form {...formProps} className="mt-6 space-y-4">
          <p className="text-muted">Informe o e-mail da sua conta para receber o link.</p>
          <Input
            label="E-mail"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="seu@email.com"
            error={errors.email}
          />
          <Button type="submit" className="bg-brand-gradient w-full" disabled={pending}>
            {pending ? 'Enviando…' : 'Enviar link'}
          </Button>
        </form>
      )}
      <p className="mt-6 text-center">
        <Link href="/entrar" className="font-semibold text-brand underline">
          Voltar para o login
        </Link>
      </p>
    </>
  );
}
