'use client';

import Link from 'next/link';
import { z } from 'zod';
import { Badge, Button, Input, PageHeader, Section, Table } from '@/components/ui';
import { inviteProfessional } from '@/lib/demo/domain';
import { run, usePanel } from '@/lib/demo/store';
import { formatDate, type Label } from '@/lib/labels';
import { required, useForm } from '@/lib/use-form';

const labels: Record<'SENT' | 'ACCEPTED' | 'REVOKED', Label> = {
  SENT: { text: 'Aguardando aceite', tone: 'attention' },
  ACCEPTED: { text: 'Aceito', tone: 'success' },
  REVOKED: { text: 'Cancelado', tone: 'neutral' },
};

export default function InvitesPage() {
  const { state } = usePanel();
  const { errors, formProps } = useForm(
    z.object({
      name: required('Informe o nome.', 120),
      email: z.email('Informe um e-mail válido.'),
    }),
    (data) =>
      run((s, ctx) => inviteProfessional(s, ctx, data), 'Convite criado. Abra o link na lista.'),
  );
  return (
    <>
      <PageHeader
        title="Convites"
        description="Profissionais só entram por aqui. Para cancelar um convite, remova o profissional."
      />
      <div className="space-y-8">
        <Section title="Novo convite">
          <form {...formProps} className="grid items-start gap-4 md:grid-cols-[1fr_1fr_auto]">
            <Input label="Nome" name="name" error={errors.name} />
            <Input label="E-mail" name="email" type="email" error={errors.email} />
            <Button type="submit" className="md:mt-7.5">
              Criar convite
            </Button>
          </form>
        </Section>
        <Table head={['Profissional', 'E-mail', 'Criado em', 'Situação', 'Link']}>
          {state.invites.map((invite) => (
            <tr key={invite.id}>
              <td>
                <Link
                  href={`/admin/profissionais/detalhe?id=${invite.userId}`}
                  className="font-semibold text-brand underline"
                >
                  {invite.name}
                </Link>
              </td>
              <td>{invite.email}</td>
              <td>{formatDate(invite.createdAt)}</td>
              <td>
                <Badge label={labels[invite.status]} />
              </td>
              <td className="whitespace-nowrap">
                {invite.status === 'SENT' ? (
                  <Link
                    href={`/convite?token=${invite.token}`}
                    target="_blank"
                    className="font-medium text-brand underline"
                  >
                    Abrir convite
                  </Link>
                ) : (
                  <span className="text-muted">Encerrado</span>
                )}
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </>
  );
}
