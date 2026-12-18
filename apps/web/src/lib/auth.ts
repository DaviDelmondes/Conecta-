'use client';

import type { Role } from '@conectae/shared';
import { isActiveMember } from '@/lib/demo/domain';
import { signInAs, signOut as demoSignOut } from '@/lib/demo/store';
import type { DemoState, User } from '@/lib/demo/model';

/**
 * Funções de autenticação usadas pelas telas. Hoje funcionam sobre a demonstração; quando a
 * API tiver o módulo `auth`, só o corpo destas funções muda (as telas continuam iguais).
 *
 * TODO(auth): trocar por chamadas à API (`NEXT_PUBLIC_API_URL`), com a sessão em cookie
 * httpOnly definido pela API. Nunca guardar senha ou token no localStorage.
 */

export type AuthResult = { ok: true; home: string } | { ok: false; message: string };

export interface SignInInput {
  email: string;
  password: string;
  /** TODO(auth): sessão longa na API. Na demonstração, a sessão vale só para a aba. */
  remember: boolean;
}

const homes: Record<Role, string> = {
  CLIENT: '/cliente',
  TECHNICIAN: '/tecnico',
  ADMIN: '/admin',
};

export const homeFor = (user: Pick<User, 'roles'>) => homes[user.roles[0] ?? 'CLIENT'];

/** Quem pode entrar: clientes sempre; equipe só com acesso ativo. */
export const canSignIn = (state: DemoState, user: User) =>
  user.roles.includes('CLIENT') || isActiveMember(state, user.id);

const wait = () => new Promise((resolve) => setTimeout(resolve, 400));

export async function signIn(state: DemoState, input: SignInInput): Promise<AuthResult> {
  await wait();
  // Demonstração: a senha não é conferida, porque as contas de exemplo não têm senha.
  const email = input.email.trim().toLowerCase();
  const user = state.users.find((item) => item.email.toLowerCase() === email);
  // A mesma mensagem para e-mail inexistente ou senha errada: não revela quem tem conta.
  if (!user || !canSignIn(state, user)) {
    return { ok: false, message: 'E-mail ou senha incorretos.' };
  }
  signInAs(user.id);
  return { ok: true, home: homeFor(user) };
}

export async function signInWithGoogle(): Promise<AuthResult> {
  // TODO(auth): login social depende do provedor escolhido e das chaves no servidor.
  await wait();
  return { ok: false, message: 'O login com Google ainda não está disponível.' };
}

export async function requestPasswordReset(email: string): Promise<{ ok: true }> {
  // TODO(auth): a API envia o link por e-mail. A resposta é sempre igual, exista ou não a conta.
  void email;
  await wait();
  return { ok: true };
}

export function signOut() {
  demoSignOut();
}
