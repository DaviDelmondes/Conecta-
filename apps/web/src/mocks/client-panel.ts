import type { IconName } from '@/components/icons';

/**
 * Conteúdo provisório do painel do cliente. Troque aqui; quando houver banco, o que for dado
 * (não texto fixo) passa a vir da API com estes mesmos tipos.
 */

export interface PromoCard {
  /** false esconde o card. */
  enabled: boolean;
  title: string;
  text: string;
  cta: { label: string; href: string };
}

// TODO: definir se haverá plano/contrato recorrente (fora do MVP pelo CLAUDE.md).
export const promoCard: PromoCard = {
  enabled: true,
  title: 'Conectaê Pro',
  text: '[Texto provisório] Contrate com ainda mais vantagens!',
  cta: { label: 'Saiba mais', href: '/#servicos' },
};

export interface HelpLink {
  title: string;
  subtitle: string;
  href: string;
}

// TODO: apontar para a central de ajuda ou o canal de atendimento quando existir.
export const helpLink: HelpLink = {
  title: 'Central de Ajuda',
  subtitle: 'Tire suas dúvidas',
  href: '/#como-funciona',
};

export interface ServiceVisual {
  icon: IconName;
  /** Foto real em `apps/web/public/servicos/` (ex.: '/servicos/srv-rede.jpg'). */
  image: string | null;
}

/** Ícone ou foto de cada serviço do catálogo, pelo id do item. */
export const serviceVisuals: Record<string, ServiceVisual> = {
  'srv-formatacao': { icon: 'laptop', image: null },
  'srv-limpeza': { icon: 'tool', image: null },
  'srv-rede': { icon: 'wifi', image: null },
  'srv-email': { icon: 'mail', image: null },
  'srv-backup': { icon: 'cloud', image: null },
};

/** Usado no diagnóstico ("Outro problema") e em serviços sem visual definido. */
export const fallbackVisual: ServiceVisual = { icon: 'shield', image: null };
