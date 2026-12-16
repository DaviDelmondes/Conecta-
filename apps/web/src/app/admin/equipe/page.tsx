'use client';

import { teamMemberTransitions, type TeamMemberStatus } from '@conectae/shared';
import Link from 'next/link';
import { z } from 'zod';
import { Badge, Button, Input, PageHeader, Section } from '@/components/ui';
import { inviteTechnician, setMemberStatus } from '@/lib/demo/domain';
import type { TeamMember } from '@/lib/demo/model';
import { run, usePanel } from '@/lib/demo/store';
import { memberLabels, roleLabels } from '@/lib/labels';
import { required, useForm } from '@/lib/use-form';

const actions: Partial<Record<TeamMemberStatus, string>> = {
  ACTIVE: 'Reativar',
  SUSPENDED: 'Suspender',
  REMOVED: 'Remover',
};

function AccessForm({ member }: { member: TeamMember }) {
  const reason = `reason-${member.userId}`;
  const options = teamMemberTransitions[member.status].filter(
    (status) => member.status !== 'INVITED' || status === 'REMOVED',
  );
  const { errors, formProps } = useForm(
    z.object({ [reason]: required('Informe o motivo.', 300) }),
    (data, submitter) =>
      run(
        (s, ctx) =>
          setMemberStatus(s, ctx, {
            userId: member.userId,
            status: submitter as TeamMemberStatus,
            reason: data[reason] ?? '',
          }),
        'Acesso alterado',
      ),
  );
  if (options.length === 0) return null;
  return (
    <details className="mt-3">
      <summary className="font-medium text-brand">Alterar acesso</summary>
      <form {...formProps} className="mt-3 max-w-lg space-y-3">
        <Input
          label="Motivo"
          name={reason}
          error={errors[reason]}
          hint="Fica registrado na auditoria. Antes, passe os atendimentos dessa pessoa para outra."
        />
        <div className="flex flex-wrap gap-3">
          {options.map((status) => (
            <Button
              key={status}
              type="submit"
              value={status}
              variant={status === 'ACTIVE' ? 'secondary' : 'danger'}
            >
              {actions[status]}
            </Button>
          ))}
        </div>
      </form>
    </details>
  );
}

export default function TeamPage() {
  const { state, user } = usePanel();
  const { errors, formProps } = useForm(
    z.object({
      name: required('Informe o nome.', 120),
      email: z.email('Informe um e-mail válido.'),
    }),
    (data) => run((s, ctx) => inviteTechnician(s, ctx, data), 'Convite criado'),
  );
  return (
    <>
      <PageHeader title="Equipe" description="Técnicos entram só por convite da administração." />
      <div className="max-w-4xl space-y-8">
        <ul className="divide-y divide-line rounded-xl border border-line">
          {state.team.map((member) => {
            const person = state.users.find((item) => item.id === member.userId);
            if (!person) return null;
            return (
              <li key={member.userId} className="px-5 py-4">
                <p className="flex flex-wrap items-center gap-3">
                  <strong>{person.name}</strong>
                  <span className="text-muted">
                    {person.roles.map((role) => roleLabels[role]).join(' e ')}, {person.email}
                  </span>
                  <Badge label={memberLabels[member.status]} />
                </p>
                {member.inviteToken && (
                  <Link
                    href={`/convite?token=${member.inviteToken}`}
                    className="font-medium text-brand underline"
                  >
                    Abrir link do convite
                  </Link>
                )}
                {person.id !== user.id && <AccessForm key={member.status} member={member} />}
              </li>
            );
          })}
        </ul>
        <Section title="Convidar técnico">
          <form {...formProps} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Nome" name="name" error={errors.name} />
              <Input label="E-mail" name="email" type="email" error={errors.email} />
            </div>
            <Button type="submit">Criar convite</Button>
            <p className="text-muted">
              Nesta demonstração nenhum e-mail é enviado: o link aparece na lista acima.
            </p>
          </form>
        </Section>
      </div>
    </>
  );
}
