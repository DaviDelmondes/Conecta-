'use client';

import { professionalTransitions, type ProfessionalStatus } from '@conectae/shared';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import {
  Badge,
  Button,
  Empty,
  Facts,
  PageHeader,
  Rating,
  Section,
  Textarea,
} from '@/components/ui';
import { ratingOf, setProfessionalStatus } from '@/lib/demo/domain';
import { run, userName, usePanel } from '@/lib/demo/store';
import { professionalLabels } from '@/lib/labels';

const actions: Partial<Record<ProfessionalStatus, string>> = {
  APPROVED: 'Aprovar',
  REJECTED: 'Recusar cadastro',
  SUSPENDED: 'Suspender',
  REMOVED: 'Remover',
};

export default function ProfessionalPage() {
  const { id } = useParams<{ id: string }>();
  const { state } = usePanel();
  const [reason, setReason] = useState('');
  const profile = state.professionals.find((item) => item.userId === id);
  const user = state.users.find((item) => item.id === id);
  if (!profile || !user) return <Empty>Profissional não encontrado.</Empty>;

  const options = professionalTransitions[profile.status].filter((status) => actions[status]);
  const contracts = state.contracts.filter((item) => item.professionalId === id);

  return (
    <>
      <PageHeader
        title={userName(state, id)}
        back={{ href: '/admin/profissionais', label: 'profissionais' }}
        description={
          <>
            <Badge label={professionalLabels[profile.status]} />
            <Rating value={ratingOf(state, id)} />
          </>
        }
      />
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Section title="Cadastro">
          {profile.headline ? (
            <>
              <p className="font-semibold">{profile.headline}</p>
              <p className="mt-2 mb-5">{profile.bio}</p>
            </>
          ) : (
            <p className="mb-5 text-muted">O convite ainda não foi aceito.</p>
          )}
          <Facts
            items={[
              ['Nome', user.name],
              ['E-mail', user.email],
              ['Cidade', profile.city || 'Não informada'],
              [
                'Categorias',
                state.categories
                  .filter((item) => profile.categoryIds.includes(item.id))
                  .map((item) => item.name)
                  .join(', ') || 'Nenhuma',
              ],
              ['Contratações', contracts.length],
            ]}
          />
        </Section>
        <div className="space-y-6">
          <Section title="Documentos">
            {profile.documents.length === 0 ? (
              <p className="text-muted">Nenhum documento enviado.</p>
            ) : (
              <ul className="space-y-2">
                {profile.documents.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-muted">
              A abertura dos arquivos depende do armazenamento privado, que ainda será ligado.
            </p>
          </Section>
          {options.length > 0 && (
            <Section title="Decisão">
              <Textarea
                label="Motivo"
                name="reason"
                rows={3}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                hint="Obrigatório, exceto para aprovar. Fica registrado na auditoria."
              />
              <div className="mt-4 flex flex-wrap gap-3">
                {options.map((status) => (
                  <Button
                    key={status}
                    variant={status === 'APPROVED' ? 'primary' : 'danger'}
                    onClick={() => {
                      const done = run(
                        (s, ctx) => setProfessionalStatus(s, ctx, { userId: id, status, reason }),
                        `Situação alterada para ${professionalLabels[status].text.toLowerCase()}`,
                      );
                      if (done) setReason('');
                    }}
                  >
                    {profile.status === 'SUSPENDED' && status === 'APPROVED'
                      ? 'Reativar'
                      : actions[status]}
                  </Button>
                ))}
              </div>
            </Section>
          )}
        </div>
      </div>
    </>
  );
}
