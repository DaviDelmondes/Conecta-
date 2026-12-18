'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { z } from 'zod';
import { PasswordInput } from '@/components/password-input';
import { Button, Input } from '@/components/ui';
import { canSignIn, homeFor, signIn, signInWithGoogle } from '@/lib/auth';
import { signInAs, useDemo } from '@/lib/demo/store';
import { roleLabels } from '@/lib/labels';
import { required, useForm } from '@/lib/use-form';

const schema = z.object({
  email: z.email('Informe um e-mail válido.'),
  password: required('Informe sua senha.', 200),
  remember: z
    .string()
    .optional()
    .transform((value) => value === 'on'),
});

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z"
      />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.8 3.6-4.9 6.7-4.9Z"
      />
    </svg>
  );
}

export default function SignInPage() {
  const router = useRouter();
  const { state } = useDemo();
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  async function handle(action: () => ReturnType<typeof signIn>) {
    setPending(true);
    setFailure(null);
    const result = await action();
    if (result.ok) {
      router.push(result.home);
      return;
    }
    setPending(false);
    setFailure(result.message);
  }

  const { errors, formProps } = useForm(schema, (data) => {
    void handle(() => signIn(state, data));
  });

  const demoUsers = state.users.filter((user) => canSignIn(state, user));

  return (
    <>
      <h2 className="text-2xl font-bold tracking-tight">Entrar na conta</h2>
      <form {...formProps} className="mt-6 space-y-4">
        <Input
          label="E-mail"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="seu@email.com"
          error={errors.email}
        />
        <PasswordInput
          label="Senha"
          name="password"
          autoComplete="current-password"
          error={errors.password}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" name="remember" className="size-4 accent-brand" />
            Lembrar de mim
          </label>
          <Link href="/recuperar-senha" className="font-semibold text-brand hover:underline">
            Esqueceu a senha?
          </Link>
        </div>
        {failure && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-medium text-red-900">
            {failure}
          </p>
        )}
        <Button type="submit" className="bg-brand-gradient w-full" disabled={pending}>
          {pending ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-sm text-muted">
        <span className="h-px flex-1 bg-line" />
        Ou entre com
        <span className="h-px flex-1 bg-line" />
      </div>
      <Button
        variant="secondary"
        className="w-full gap-3"
        disabled={pending}
        onClick={() => void handle(signInWithGoogle)}
      >
        <GoogleIcon />
        Continuar com Google
      </Button>

      <p className="mt-6 text-center text-muted">
        Não tem uma conta?{' '}
        <Link href="/cadastro" className="font-semibold text-brand underline">
          Cadastre-se
        </Link>
      </p>

      <details className="group mt-6 rounded-xl bg-mist">
        <summary className="flex items-center justify-between px-4 py-3 font-semibold">
          Acessos de demonstração
          <span aria-hidden className="transition-transform group-open:rotate-180">
            ▾
          </span>
        </summary>
        <p className="px-4 text-sm text-muted">
          Ou digite o e-mail de uma destas contas, com qualquer senha. Abra cada acesso em uma aba
          para acompanhar o mesmo pedido como cliente, administração e técnico.
        </p>
        <ul className="mt-2 divide-y divide-line px-2 pb-2">
          {demoUsers.map((user) => (
            <li key={user.id}>
              <button
                type="button"
                className="flex w-full flex-wrap items-center justify-between gap-x-4 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-white"
                onClick={() => {
                  signInAs(user.id);
                  router.push(homeFor(user));
                }}
              >
                <span className="font-semibold">{user.companyName ?? user.name}</span>
                <span className="text-sm text-muted">
                  {user.roles.map((role) => roleLabels[role]).join(' e ')}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}
