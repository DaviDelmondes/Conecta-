'use client';

import { Button, Facts, PageHeader, Section } from '@/components/ui';
import { usePanel } from '@/lib/demo/store';

export default function AccountPage() {
  const { state, user } = usePanel();

  function exportData() {
    const requests = state.requests.filter((item) => item.clientId === user.id);
    const requestIds = new Set(requests.map((item) => item.id));
    const contracts = state.contracts.filter((item) => item.clientId === user.id);
    const contractIds = new Set(contracts.map((item) => item.id));
    const data = {
      conta: user,
      solicitacoes: requests,
      propostas: state.proposals.filter((item) => requestIds.has(item.requestId)),
      // A comissão é um dado entre a Conectaê e o profissional.
      contratacoes: contracts.map(({ snapshot: { commissionBps: _bps, ...terms }, ...item }) => ({
        ...item,
        termos: terms,
      })),
      pagamentos: state.payments.filter((item) => contractIds.has(item.contractId)),
      mensagens: state.messages.filter((item) => item.authorId === user.id),
      avaliacoes: state.reviews.filter((item) => item.authorId === user.id),
      reclamacoes: state.complaints.filter((item) => item.authorId === user.id),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'meus-dados-conectae.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <PageHeader title="Minha conta" />
      <div className="max-w-2xl space-y-6">
        <Section title="Dados pessoais">
          <Facts
            items={[
              ['Nome', user.name],
              ...(user.companyName ? ([['Empresa', user.companyName]] as [string, string][]) : []),
              ['E-mail', user.email],
              [
                'Tipo de conta',
                user.personType === 'COMPANY' ? 'Pessoa jurídica' : 'Pessoa física',
              ],
            ]}
          />
        </Section>
        <Section title="Seus dados na Conectaê">
          <p className="mb-4">
            Baixe uma cópia das suas solicitações, contratações, mensagens e avaliações.
          </p>
          <Button variant="secondary" onClick={exportData}>
            Baixar meus dados
          </Button>
        </Section>
      </div>
    </>
  );
}
