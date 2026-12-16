'use client';

import { useParams } from 'next/navigation';
import { Negotiation } from '@/components/negotiation';
import { Empty } from '@/components/ui';
import { viewRequestAsProfessional } from '@/lib/demo/domain';
import { usePanel } from '@/lib/demo/store';

export default function ProfessionalProposalPage() {
  const { id } = useParams<{ id: string }>();
  const { state, user } = usePanel();
  const proposal = state.proposals.find(
    (item) => item.id === id && item.professionalId === user.id,
  );
  const request = proposal && viewRequestAsProfessional(state, user.id, proposal.requestId);
  if (!proposal || !request) return <Empty>Não encontramos esta proposta na sua conta.</Empty>;
  return (
    <Negotiation
      side="PROFESSIONAL"
      proposal={proposal}
      requestTitle={request.title}
      area={request.mode === 'REMOTE' ? 'Remoto' : request.area}
      back={{ href: '/profissional/propostas', label: 'propostas' }}
    />
  );
}
