'use client';

import type { ProfessionalStatus } from '@conectae/shared';
import { useState } from 'react';
import { Badge, ButtonLink, Empty, List, ListRow, PageHeader } from '@/components/ui';
import { userName, usePanel } from '@/lib/demo/store';
import { professionalLabels } from '@/lib/labels';

export default function ProfessionalsPage() {
  const { state } = usePanel();
  const [filter, setFilter] = useState('ALL');
  const visible = state.professionals.filter((item) => filter === 'ALL' || item.status === filter);
  return (
    <>
      <PageHeader title="Profissionais">
        <label className="flex items-center gap-2">
          <span className="text-muted">Situação</span>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-lg border border-line bg-white px-3 py-2 font-medium"
          >
            <option value="ALL">Todas</option>
            {(Object.keys(professionalLabels) as ProfessionalStatus[]).map((status) => (
              <option key={status} value={status}>
                {professionalLabels[status].text}
              </option>
            ))}
          </select>
        </label>
        <ButtonLink href="/admin/convites">Convidar profissional</ButtonLink>
      </PageHeader>
      {visible.length === 0 ? (
        <Empty>Nenhum profissional nesta situação.</Empty>
      ) : (
        <List>
          {visible.map((item) => (
            <ListRow
              key={item.userId}
              href={`/admin/profissionais/detalhe?id=${item.userId}`}
              title={userName(state, item.userId)}
              meta={item.headline || 'Cadastro ainda não preenchido'}
              aside={<Badge label={professionalLabels[item.status]} />}
            />
          ))}
        </List>
      )}
    </>
  );
}
