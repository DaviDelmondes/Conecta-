'use client';

import { PageHeader, Table } from '@/components/ui';
import { userName, usePanel } from '@/lib/demo/store';
import { formatDateTime } from '@/lib/labels';

export default function AuditPage() {
  const { state } = usePanel();
  return (
    <>
      <PageHeader
        title="Auditoria"
        description="Registro das ações administrativas. Os itens não podem ser alterados nem apagados."
      />
      <Table head={['Data', 'Autor', 'Ação', 'Item', 'Antes', 'Depois']}>
        {state.audit.map((entry) => (
          <tr key={entry.id}>
            <td className="whitespace-nowrap">{formatDateTime(entry.createdAt)}</td>
            <td className="whitespace-nowrap">{userName(state, entry.authorId)}</td>
            <td className="min-w-40 font-semibold">{entry.action}</td>
            <td>{entry.target}</td>
            <td className="text-muted">{entry.before}</td>
            <td>{entry.after}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
