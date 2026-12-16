'use client';

import { useState } from 'react';
import { Empty, List, ListRow, PageHeader } from '@/components/ui';
import { listOpportunities } from '@/lib/demo/domain';
import { usePanel } from '@/lib/demo/store';
import { formatDate } from '@/lib/labels';

export default function OpportunitiesPage() {
  const { state, user } = usePanel();
  const [mode, setMode] = useState('ALL');
  const all = listOpportunities(state, user.id);
  const visible = all.filter((item) => mode === 'ALL' || item.mode === mode);
  return (
    <>
      <PageHeader
        title="Oportunidades"
        description="Pedidos abertos nas categorias em que você atua."
      >
        {all.length > 0 && (
          <label className="flex items-center gap-2">
            <span className="text-muted">Atendimento</span>
            <select
              value={mode}
              onChange={(event) => setMode(event.target.value)}
              className="rounded-lg border border-line bg-white px-3 py-2 font-medium"
            >
              <option value="ALL">Todos</option>
              <option value="ONSITE">No local</option>
              <option value="REMOTE">Remoto</option>
            </select>
          </label>
        )}
      </PageHeader>
      {visible.length === 0 ? (
        <Empty>
          {all.length === 0
            ? 'Nenhum pedido novo nas suas categorias. Assim que um cliente publicar, ele aparece aqui.'
            : 'Nenhum pedido com este tipo de atendimento.'}
        </Empty>
      ) : (
        <List>
          {visible.map((item) => (
            <ListRow
              key={item.id}
              href={`/profissional/oportunidades/detalhe?id=${item.id}`}
              title={item.title}
              meta={`${item.mode === 'REMOTE' ? 'Remoto' : item.area}, publicado em ${formatDate(item.createdAt)}`}
              aside={
                <span className="text-muted">
                  {state.categories.find((category) => category.id === item.categoryId)?.name}
                </span>
              }
            />
          ))}
        </List>
      )}
    </>
  );
}
