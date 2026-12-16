'use client';

import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { Button, ButtonLink, Empty, Input, PageHeader } from '@/components/ui';
import { acceptInvite } from '@/lib/demo/domain';
import { run, signInAs, useDemo, userName } from '@/lib/demo/store';
import { useForm } from '@/lib/use-form';
import { useQuery } from '@/lib/use-query';

const schema = z.object({
  password: z.string().min(8, 'Use pelo menos 8 caracteres.').max(200),
});

export default function InvitePage() {
  const token = useQuery('token');
  const router = useRouter();
  const { ready, state } = useDemo();
  const member = state.team.find((item) => token && item.inviteToken === token);
  const { errors, formProps } = useForm(schema, () => {
    // A senha é só validada: a demonstração não a guarda.
    if (member && run((s) => acceptInvite(s, token), 'Acesso ativado')) {
      signInAs(member.userId);
      router.push('/tecnico');
    }
  });

  if (!ready) return <p className="text-muted">Carregando…</p>;
  if (!member) {
    return (
      <Empty action={<ButtonLink href="/entrar">Ir para a entrada</ButtonLink>}>
        Este convite não existe, já foi usado ou foi cancelado. Peça um novo à administração.
      </Empty>
    );
  }
  return (
    <>
      <PageHeader
        title={`Boas-vindas, ${userName(state, member.userId)}`}
        description="Crie sua senha para ver os atendimentos atribuídos a você."
      />
      <form {...formProps} className="space-y-5">
        <Input
          label="Senha"
          name="password"
          type="password"
          autoComplete="new-password"
          error={errors.password}
          hint="Pelo menos 8 caracteres. Nesta demonstração, a senha não é guardada."
        />
        <Button type="submit" className="w-full">
          Ativar acesso
        </Button>
      </form>
    </>
  );
}
