'use client';

import { useQuery } from '@/lib/use-query';
import { ClientNegotiation } from '@/components/negotiation';

export default function ClientProposalPage() {
  const id = useQuery('id');
  return <ClientNegotiation proposalId={id} />;
}
