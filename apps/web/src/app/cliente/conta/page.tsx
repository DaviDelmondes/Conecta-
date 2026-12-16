'use client';

import { Button, Facts, PageHeader, Section } from '@/components/ui';
import { usePanel } from '@/lib/demo/store';

export default function AccountPage() {
  const { state, user } = usePanel();

  function exportData() {
    const orders = state.orders.filter((item) => item.clientId === user.id);
    const ids = new Set(orders.map((item) => item.id));
    const own = <T extends { orderId: string }>(list: T[]) =>
      list.filter((item) => ids.has(item.orderId));
    const data = {
      conta: user,
      // O texto dos avisos do técnico à administração é interno; vai só a quantidade.
      pedidos: orders.map(({ extraNotices, ...order }) => ({
        ...order,
        avisosInternos: extraNotices.length,
      })),
      orcamentos: own(state.quotes),
      pagamentos: own(state.payments),
      avaliacoes: own(state.reviews),
      reclamacoes: own(state.complaints),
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
            Baixe uma cópia dos seus pedidos, orçamentos, pagamentos e avaliações.
          </p>
          <Button variant="secondary" onClick={exportData}>
            Baixar meus dados
          </Button>
        </Section>
      </div>
    </>
  );
}
