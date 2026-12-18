import type { IconName } from '@/components/icons';

/**
 * Todos os textos da página inicial. Edite aqui; os componentes só cuidam do visual.
 * Trechos entre [colchetes] são provisórios e precisam ser revisados antes de divulgar.
 */

export const nav = [
  { label: 'Sobre', href: '#sobre' },
  { label: 'Serviços', href: '#servicos' },
  { label: 'Como funciona', href: '#como-funciona' },
  { label: 'Perguntas', href: '#perguntas' },
];

export const hero = {
  badge: 'Equipe própria em São Paulo e região',
  // O trecho `highlight` aparece em gradiente.
  title: { before: 'Suporte de TI', highlight: 'sem surpresa', after: 'no preço' },
  description:
    'Formatação, rede, backup e outros problemas resolvidos pela equipe da Conectaê. Você aprova o valor antes de começarmos.',
  primary: { label: 'Pedir um serviço', href: '/cliente/pedidos/novo' },
  secondary: { label: 'Ver preços', href: '#precos' },
  highlights: [
    'Preço aprovado antes do serviço',
    'Atendimento remoto e presencial',
    'Equipe própria em São Paulo',
  ],
};

/** Faixa com rolagem infinita. Só nomes e ícones genéricos, sem logos de marcas. */
export const areas: { label: string; icon: IconName }[] = [
  { label: 'Windows', icon: 'laptop' },
  { label: 'Redes', icon: 'network' },
  { label: 'Wi-Fi', icon: 'wifi' },
  { label: 'Impressoras', icon: 'printer' },
  { label: 'Servidores', icon: 'server' },
  { label: 'Backup', icon: 'cloud' },
];

export const about = {
  title: 'Uma equipe técnica de verdade, do pedido ao relatório',
  text: [
    '[Texto provisório] A Conectaê é uma empresa de TI com técnicos próprios. Quem vai até você faz parte da nossa equipe, e você sabe o nome antes da visita.',
    'Cuidamos de computadores, redes e rotinas de backup de casas e pequenas empresas, com preço combinado antes e relatório no fim.',
  ],
  primary: { label: 'Fale conosco', href: '#contato' },
  secondary: { label: 'Saiba mais', href: '#como-funciona' },
  /** Foto real: apps/web/public/landing/sobre.jpg (1200×900). Deixe null para o placeholder. */
  image: null as string | null,
  imageAlt: 'Técnico da Conectaê em atendimento',
};

export const why = {
  title: 'Por que escolher a Conectaê',
  subtitle: 'Sem intermediários: você fala com a empresa que faz o serviço.',
  cards: [
    {
      title: 'Preço combinado antes',
      text: 'Serviços do catálogo têm preço fixo. Nos outros casos, você recebe um orçamento e decide. Se surgir algo a mais no atendimento, nada é feito sem o seu sim.',
      icon: 'wallet' as IconName,
    },
    {
      title: 'Técnicos da nossa equipe',
      text: 'Não é marketplace: a Conectaê define quem vai, acompanha o atendimento e responde por ele. No fim, você recebe o relatório do que foi feito.',
      icon: 'shield' as IconName,
    },
  ],
};

export const guarantees: { title: string; text: string; icon: IconName }[] = [
  {
    title: 'O preço só muda com o seu sim',
    icon: 'wallet',
    text: 'Apareceu um imprevisto? Enviamos um orçamento complementar com o motivo. Sem a sua aprovação, nada é feito nem cobrado.',
  },
  {
    title: 'Você sabe quem vai',
    icon: 'user',
    text: 'Os técnicos são da nossa equipe. Você recebe o nome antes da visita, e nenhum outro técnico vê o seu endereço.',
  },
  {
    title: 'Seus dados, sua autorização',
    icon: 'shield',
    text: 'Ninguém mexe no seu computador sem você autorizar o acesso e ser avisado sobre o backup. Não ficamos com cópias.',
  },
];

export const steps = {
  title: 'Como funciona',
  items: [
    {
      title: 'Faça seu pedido',
      text: 'Escolha um serviço do catálogo ou descreva o problema.',
      icon: 'orders' as IconName,
    },
    {
      title: 'Receba o orçamento',
      text: 'Veja o valor e o que está incluído. Você aprova e paga pela plataforma.',
      icon: 'wallet' as IconName,
    },
    {
      title: 'Atendimento',
      text: 'Marcamos o horário e avisamos o nome do técnico. Remoto ou no endereço.',
      icon: 'tool' as IconName,
    },
    {
      title: 'Serviço concluído',
      text: 'Você recebe o relatório, confirma a conclusão e avalia o atendimento.',
      icon: 'check' as IconName,
    },
  ],
};

export interface ServiceCard {
  title: string;
  text: string;
  icon: IconName;
  /** Id do item do catálogo, ou 'diagnostico' para pedir orçamento. */
  service: string;
  /** Foto real em apps/web/public/landing/ (800×500), ex.: '/landing/servico-redes.jpg'. */
  image: string | null;
  featured?: boolean;
}

export const services = {
  title: 'Nossos serviços',
  subtitle: 'Do computador de casa à rede da empresa.',
  cta: 'Solicitar',
  items: [
    {
      title: 'Manutenção de computadores',
      text: 'Limpeza interna, troca da pasta térmica e revisão geral.',
      icon: 'tool',
      service: 'srv-limpeza',
      image: null,
    },
    {
      title: 'Redes e Internet',
      text: 'Instalação e configuração de roteador, com teste de sinal nos ambientes.',
      icon: 'wifi',
      service: 'srv-rede',
      image: null,
      featured: true,
    },
    {
      title: 'Infraestrutura de TI',
      text: 'Servidores, cabeamento e organização da rede da sua empresa, sob orçamento.',
      icon: 'server',
      service: 'diagnostico',
      image: null,
    },
    {
      title: 'Suporte técnico',
      text: 'Não sabe o que é? Conte o problema e receba um orçamento para aprovar.',
      icon: 'help',
      service: 'diagnostico',
      image: null,
    },
    {
      title: 'Formatação e otimização',
      text: 'Cópia dos seus arquivos, sistema reinstalado e programas básicos.',
      icon: 'laptop',
      service: 'srv-formatacao',
      image: null,
    },
    {
      title: 'Backup e segurança',
      text: 'Cópia automática em nuvem ou disco externo, com teste de restauração.',
      icon: 'cloud',
      service: 'srv-backup',
      image: null,
    },
  ] satisfies ServiceCard[],
};

export const pricing = {
  title: 'Do pedido ao relatório, tudo claro',
  listTitle: 'Serviços e preços',
  listNote: 'Valores de exemplo, enquanto o catálogo é definido.',
};

/** Cards animados da seção de preços. */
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

// TODO: as respostas marcadas [a definir] dependem de decisões pendentes (CLAUDE.md).
export const faq = {
  title: 'Perguntas frequentes',
  items: [
    {
      question: 'Quanto custa?',
      answer:
        'Os serviços do catálogo têm preço fixo, mostrado antes do pedido. Para outros problemas, enviamos um orçamento e você decide se aprova. Nada é cobrado sem a sua aprovação.',
    },
    {
      question: 'Vocês atendem a distância?',
      answer:
        'Sim. Vários serviços, como configuração de e-mail e backup, podem ser feitos remotamente. Na hora do pedido você vê quais formas de atendimento cada serviço aceita.',
    },
    {
      question: 'Qual região vocês atendem?',
      answer:
        'São Paulo e região metropolitana. [a definir: bairros atendidos e taxa de deslocamento.]',
    },
    {
      question: 'Em quanto tempo vocês atendem?',
      answer: '[a definir: prazo de resposta e horários de atendimento.]',
    },
    {
      question: 'O serviço tem garantia?',
      answer: '[a definir: prazo e condições da garantia.]',
    },
    {
      question: 'Quais são as formas de pagamento?',
      answer:
        'O pagamento é feito pela plataforma, depois que você aprova o valor. [a definir: formas aceitas, conforme o provedor de pagamento escolhido.]',
    },
  ],
};

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  /** Foto autorizada em apps/web/public/landing/ ou null para as iniciais. */
  image: string | null;
}

export const testimonials = {
  title: 'O que nossos clientes dizem',
  subtitle: 'Depoimentos reais, publicados com autorização.',
  // Só depoimentos reais e autorizados. A seção fica oculta enquanto `site.testimonialsEnabled` for false.
  items: [] as Testimonial[],
};

export const cta = {
  title: 'Precisou? Conectaê!',
  subtitle: 'Conte o que está acontecendo. Você recebe o preço antes e decide se quer seguir.',
  primary: { label: 'Solicitar orçamento', href: '/cliente/pedidos/novo?servico=diagnostico' },
  whatsapp: 'Falar no WhatsApp',
  /** Usado no lugar do WhatsApp enquanto o número não estiver configurado. */
  fallback: { label: 'Ver serviços', href: '#servicos' },
};

export const footer = {
  description:
    'Empresa de serviços de TI com equipe própria, atendendo São Paulo e região metropolitana.',
  columns: [
    {
      title: 'Empresa',
      links: [
        { label: 'Sobre', href: '#sobre' },
        { label: 'Por que a Conectaê', href: '#por-que' },
        { label: 'Contato', href: '#contato' },
      ],
    },
    {
      title: 'Serviços',
      links: [
        { label: 'Nossos serviços', href: '#servicos' },
        { label: 'Preços', href: '#precos' },
        { label: 'Pedir orçamento', href: '/cliente/pedidos/novo?servico=diagnostico' },
      ],
    },
    {
      title: 'Suporte',
      links: [
        { label: 'Como funciona', href: '#como-funciona' },
        { label: 'Perguntas frequentes', href: '#perguntas' },
        { label: 'Entrar', href: '/entrar' },
      ],
    },
  ],
  newsletter: {
    title: 'Novidades',
    text: 'Dicas de TI e avisos da Conectaê, sem spam.',
    button: 'Assinar',
  },
  copyright: 'Conectaê. Todos os direitos reservados.',
};
