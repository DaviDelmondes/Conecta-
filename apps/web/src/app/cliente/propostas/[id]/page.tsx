'use client';

import { useParams } from 'next/navigation';
import { ClientNegotiation } from '@/components/negotiation';

export default function ClientProposalPage() {
  const { id } = useParams<{ id: string }>();
  return <ClientNegotiation proposalId={id} />;
}
