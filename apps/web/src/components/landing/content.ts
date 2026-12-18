/**
 * Textos e números da página inicial. Troque aqui; os componentes só cuidam do visual.
 */

export const hero = {
  badge: 'Equipe própria em São Paulo e região',
  // O trecho `highlight` aparece em gradiente.
  title: { before: 'Suporte de TI', highlight: 'sem surpresa', after: 'no preço' },
  description:
    'Formatação, rede, backup e outros problemas resolvidos pela equipe da Conectaê. Você aprova o valor antes de começarmos.',
  primary: { label: 'Pedir um serviço', href: '/cliente/pedidos/novo' },
  secondary: { label: 'Ver preços', href: '#precos' },
};

export interface Stat {
  /** `null` mostra "00" e o aviso de preencher. Com um número real, o contador anima. */
  value: number | null;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

// TODO: preencher com números reais da empresa. Não publicar estimativas.
export const stats: Stat[] = [
  { value: null, label: 'atendimentos concluídos' },
  { value: null, decimals: 1, label: 'nota média dos clientes' },
  { value: null, suffix: ' h', label: 'tempo médio de resposta' },
];

export interface MiniCard {
  title: string;
  value: string;
  caption: string;
}

export interface Feature {
  label: string;
  title: string;
  description: string;
  /** `'catalog'` usa os serviços e preços do catálogo, para nunca divergir da lista. */
  cards: MiniCard[] | 'catalog';
}

export const features: Feature[] = [
  {
    label: 'Catálogo',
    title: 'Preço fixo, já na tela',
    description: 'Escolha o serviço e veja o valor antes de pedir.',
    cards: 'catalog',
  },
  {
    label: 'Diagnóstico',
    title: 'Outro problema? Conte para nós',
    description: 'Descreva o problema e receba um orçamento para aprovar ou recusar.',
    cards: [
      { title: 'Você descreve', value: '1 de 3', caption: 'Pedido' },
      { title: 'Nós avaliamos', value: '2 de 3', caption: 'Orçamento' },
      { title: 'Você decide', value: '3 de 3', caption: 'Aprovação' },
    ],
  },
  {
    label: 'Acompanhamento',
    title: 'Saiba o que está acontecendo',
    description: 'Do agendamento ao relatório final, cada etapa aparece no seu pedido.',
    cards: [
      { title: 'Pago', value: 'seg, 12h', caption: 'Pedido' },
      { title: 'Agendado', value: 'qui, 14h', caption: 'Visita' },
      { title: 'Em atendimento', value: 'qui, 14h', caption: 'No local' },
      { title: 'Concluído', value: 'qui, 16h', caption: 'Relatório' },
    ],
  },
];
