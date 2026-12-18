import { Empty, PageHeader } from '@/components/ui';

// TODO: conteúdo a definir com o dono do produto (ver "Decisões pendentes" no CLAUDE.md).
export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Configurações" />
      <Empty>
        As configurações dependem de decisões ainda pendentes: área de atendimento, horários,
        política de cancelamento e reembolso, garantia e provedor de pagamento.
      </Empty>
    </>
  );
}
