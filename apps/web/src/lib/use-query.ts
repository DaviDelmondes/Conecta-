'use client';

import { useSearchParams } from 'next/navigation';

/**
 * Lê um parâmetro da URL (`?id=...`). As telas de detalhe usam isso em vez de rotas
 * dinâmicas porque a versão publicada é estática e os ids são criados durante o uso.
 */
export function useQuery(name: string): string {
  return useSearchParams().get(name) ?? '';
}
