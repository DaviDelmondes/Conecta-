import { Empty, PageHeader } from '@/components/ui';

// TODO: conteúdo a definir com o dono do produto (ver "Decisões pendentes" no CLAUDE.md).
export default function ReportsPage() {
  return (
    <>
      <PageHeader title="Relatórios" />
      <Empty>
        Relatórios da operação (atendimentos por técnico, tempo de resposta, serviços mais pedidos)
        ainda não foram definidos. Diga quais números você quer acompanhar.
      </Empty>
    </>
  );
}
