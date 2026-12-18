/**
 * Fluxo do chat de atendimento da página inicial. Sem IA e sem servidor: tudo acontece
 * no navegador, e a conversa some ao fechar ou recarregar a página.
 *
 * Regras para editar:
 * - Não pedir nome, telefone, e-mail nem outro dado pessoal (LGPD).
 * - Não prometer preço nem prazo: use só o que a página inicial já diz.
 */

export type TopicId = 'formatacao' | 'manutencao' | 'programas' | 'redes' | 'outros';

export interface ChatFaq {
  question: string;
  answer: string;
}

export interface ChatTopic {
  id: TopicId;
  /** Texto do botão no menu inicial. */
  label: string;
  /** Resposta do bot ao escolher o assunto. */
  intro: string;
  /** Id do item do catálogo, ou 'diagnostico' para pedir orçamento ("Outro problema"). */
  service: string;
  /** Palavras que levam a este assunto quando a pessoa digita. Sem acento, em minúsculas. */
  keywords: string[];
  /** Respostas comuns para "Qual o problema?". "Outro (digitar)" é sempre incluído no fim. */
  problems: string[];
  /** Opções de "Qual equipamento?". Sem isto, usa `chat.equipment.options`. */
  equipment?: string[];
  faq: ChatFaq[];
}

export const chat = {
  name: 'Conectaê',
  status: 'Atendimento online',
  launcherLabel: 'Abrir o chat de atendimento',
  closeLabel: 'Fechar o chat',
  teaser: 'Precisa de ajuda?',
  /** Segundos até o balão aparecer, uma vez por visita. */
  teaserDelay: 6,
  /** Tempo do "digitando..." antes de cada resposta, em milissegundos. */
  typingMs: 600,
  inputLabel: 'Escreva sua mensagem',
  inputPlaceholder: 'Escreva sua dúvida...',
  sendLabel: 'Enviar',
  privacyNote: 'Não informe dados pessoais aqui. A conversa não é salva.',

  greeting: 'Olá! 👋 Seja bem-vindo à Conectaê! Como podemos ajudar você hoje?',
  menuAgain: 'Certo! Como podemos ajudar?',
  notUnderstood: 'Não entendi muito bem 😅 Escolha uma das opções abaixo:',
  faqPrompt: 'Qual é a sua dúvida?',
  afterAnswer: 'Posso ajudar com mais alguma coisa?',
  redirecting: 'Vou te levar para lá. 😉',

  /** Perguntas rápidas depois de escolher o serviço. As respostas só montam a mensagem. */
  equipment: {
    question: 'Qual equipamento?',
    options: ['Notebook', 'Computador de mesa', 'Outro'],
  },
  problem: {
    question: 'Qual o problema?',
    other: 'Outro (digitar)',
    askText: 'Descreva o problema em poucas palavras, sem dados pessoais:',
    placeholder: 'Descreva o problema...',
  },
  summary: {
    title: 'Confira o resumo:',
    service: 'Serviço',
    equipment: 'Equipamento',
    problem: 'Problema',
    /** Mostrado no fim quando o WhatsApp está configurado. */
    withWhatsapp:
      'Um atendente continua com você pelo WhatsApp. Se preferir, faça o pedido pelo site.',
    /** Mostrado no fim quando o WhatsApp não está configurado. */
    withoutWhatsapp: 'Você pode fazer o pedido pelo site, com o serviço já escolhido.',
  },

  labels: {
    continueWhatsapp: 'Continuar no WhatsApp',
    request: 'Solicitar pelo site',
    question: 'Tenho uma dúvida',
    restart: 'Recomeçar',
    back: 'Voltar ao início',
    whatsapp: 'Falar com um atendente',
  },

  /** Item do menu inicial que leva direto a outra página. */
  track: {
    label: 'Acompanhar meu pedido',
    reply: 'Seus pedidos ficam no painel do cliente. Se ainda não entrou, faça login primeiro.',
    href: '/cliente/pedidos',
    keywords: ['pedido', 'acompanhar', 'status', 'andamento', 'login', 'entrar', 'minha conta'],
  },

  /** Mensagem pronta do WhatsApp no fim do fluxo, uma linha por item. */
  whatsappTemplate: [
    'Olá! Vim pelo site da Conectaê.',
    'Serviço: {servico}',
    'Equipamento: {equipamento}',
    'Problema: {problema}',
  ],

  topics: [
    {
      id: 'formatacao',
      label: 'Formatação de computador',
      intro: 'Perfeito! 💻 Temos uma equipe preparada para ajudar com a formatação.',
      service: 'srv-formatacao',
      keywords: ['format', 'windows', 'sistema', 'reinstal', 'virus'],
      problems: [
        'Computador lento',
        'Vírus ou propagandas',
        'Sistema não inicia',
        'Quero reinstalar o Windows',
      ],
      faq: [
        {
          question: 'Vou perder meus arquivos?',
          answer:
            'Antes de formatar, avisamos sobre o backup e pedimos a sua autorização. O serviço inclui a cópia dos seus arquivos, e não ficamos com cópias depois.',
        },
        {
          question: 'Quanto custa?',
          answer:
            'A formatação está no catálogo, com preço fixo mostrado antes do pedido. Nada é cobrado sem a sua aprovação.',
        },
      ],
    },
    {
      id: 'manutencao',
      label: 'Manutenção de notebook',
      intro: 'Perfeito! 🔧 Fazemos limpeza interna, troca da pasta térmica e revisão geral.',
      service: 'srv-limpeza',
      keywords: [
        'notebook',
        'lento',
        'esquent',
        'quente',
        'limpeza',
        'manutencao',
        'ventoinha',
        'barulho',
      ],
      problems: ['Esquentando muito', 'Barulho na ventoinha', 'Desligando sozinho', 'Muito lento'],
      faq: [
        {
          question: 'E se encontrarem outro problema?',
          answer:
            'Enviamos um orçamento complementar com o motivo. Sem a sua aprovação, nada é feito nem cobrado.',
        },
        {
          question: 'Quem vai fazer o atendimento?',
          answer: 'Um técnico da nossa equipe. Você recebe o nome dele antes da visita.',
        },
      ],
    },
    {
      id: 'programas',
      label: 'Instalação de programas',
      intro:
        'Certo! 🧩 Conte quais programas você precisa no pedido de orçamento, e enviamos o valor para você aprovar.',
      service: 'diagnostico',
      keywords: ['programa', 'software', 'aplicativo', 'office'],
      problems: ['Pacote Office', 'Antivírus', 'Programas de trabalho', 'Impressora ou drivers'],
      faq: [
        {
          question: 'Como funciona o orçamento?',
          answer:
            'Você descreve o que precisa, a Conectaê envia um orçamento, e você aprova ou recusa. Nada é cobrado sem a sua aprovação.',
        },
        {
          question: 'Vocês atendem a distância?',
          answer:
            'Vários serviços podem ser feitos remotamente. No pedido, você vê quais formas de atendimento estão disponíveis.',
        },
      ],
    },
    {
      id: 'redes',
      label: 'Redes e Wi-Fi',
      intro: 'Perfeito! 📶 Instalamos e configuramos o roteador, com teste de sinal nos ambientes.',
      service: 'srv-rede',
      keywords: ['wifi', 'wi-fi', 'internet', 'rede', 'roteador', 'sinal', 'conexao'],
      problems: [
        'Wi-Fi não chega em todos os cômodos',
        'Internet caindo',
        'Instalar roteador novo',
        'Rede da empresa',
      ],
      faq: [
        {
          question: 'Qual região vocês atendem?',
          answer: 'São Paulo e região metropolitana.',
        },
        {
          question: 'Quanto custa?',
          answer:
            'A instalação de rede está no catálogo, com preço fixo mostrado antes do pedido. Nada é cobrado sem a sua aprovação.',
        },
      ],
    },
    {
      id: 'outros',
      label: 'Outros serviços',
      intro: 'Certo! 🛠️ Conte o que está acontecendo, e a nossa equipe avalia.',
      service: 'diagnostico',
      keywords: ['orcamento', 'outro', 'outra coisa', 'diagnostico', 'nao sei', 'problema'],
      problems: [],
      faq: [
        {
          question: 'Como funciona o orçamento?',
          answer:
            'Você descreve o que precisa, a Conectaê envia um orçamento, e você aprova ou recusa. Nada é cobrado sem a sua aprovação.',
        },
        {
          question: 'Qual região vocês atendem?',
          answer: 'São Paulo e região metropolitana.',
        },
      ],
    },
  ] satisfies ChatTopic[],
};

/** Minúsculas e sem acentos, para comparar o que a pessoa digitou. */
export const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

export type ChatMatch = { kind: 'topic'; topic: ChatTopic } | { kind: 'track' } | null;

/** Assunto com mais palavras-chave no texto (empate: o primeiro da lista; "acompanhar pedido" só vence com mais palavras), ou null. */
export function matchText(text: string): ChatMatch {
  const value = normalize(text);
  if (!value) return null;
  const hits = (keywords: string[]) =>
    keywords.filter((word) => value.includes(normalize(word))).length;
  let best: ChatTopic | null = null;
  let bestHits = 0;
  for (const topic of chat.topics) {
    const count = hits(topic.keywords);
    if (count > bestHits) [best, bestHits] = [topic, count];
  }
  const trackHits = hits(chat.track.keywords);
  if (trackHits > bestHits) return { kind: 'track' };
  return best ? { kind: 'topic', topic: best } : null;
}

export interface ChatAnswers {
  topic: ChatTopic;
  equipment: string;
  problem: string;
}

/** Texto da mensagem do WhatsApp, montado só com as respostas do chat. */
export function whatsappText({ topic, equipment, problem }: ChatAnswers): string {
  return chat.whatsappTemplate
    .map((line) =>
      line
        .replace('{servico}', topic.label)
        .replace('{equipamento}', equipment)
        .replace('{problema}', problem),
    )
    .join('\n');
}

/** Resumo mostrado no chat antes de seguir. */
export function summaryText({ topic, equipment, problem }: ChatAnswers): string {
  const { summary } = chat;
  return [
    summary.title,
    `${summary.service}: ${topic.label}`,
    `${summary.equipment}: ${equipment}`,
    `${summary.problem}: ${problem}`,
  ].join('\n');
}
