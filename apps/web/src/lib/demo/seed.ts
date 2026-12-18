import { sumCents, type ServiceOrderStatus } from '@conectae/shared';
import type {
  CatalogItem,
  DemoState,
  LineItem,
  Payment,
  Quote,
  ServiceOrder,
  ServiceReport,
} from './model';

/** Pessoas, serviços e preços fictícios, só para demonstrar as telas. */

const home = { street: 'Rua das Acácias, 120, ap. 34', district: 'Pinheiros', city: 'São Paulo' };
const shop = { street: 'Avenida dos Ipês, 88', district: 'Centro', city: 'Guarulhos' };

// TODO: itens e preços reais do catálogo ainda não definidos.
const catalog: CatalogItem[] = [
  {
    id: 'srv-formatacao',
    name: 'Formatação com cópia dos arquivos',
    description: 'Cópia dos seus arquivos, sistema reinstalado e programas básicos.',
    priceCents: 22_000,
    modes: ['ONSITE'],
    addons: [
      { id: 'add-programas', name: 'Instalação de até 6 programas seus', priceCents: 6_000 },
    ],
    checklist: [
      'Conferir com o cliente o que precisa ser copiado',
      'Copiar os arquivos e testar a cópia',
      'Reinstalar o sistema',
      'Devolver os arquivos e apagar a cópia',
    ],
    active: true,
  },
  {
    id: 'srv-limpeza',
    name: 'Limpeza e manutenção de notebook',
    description: 'Limpeza interna, troca da pasta térmica e revisão geral.',
    priceCents: 18_000,
    modes: ['ONSITE'],
    addons: [],
    checklist: ['Testar antes de abrir', 'Limpar e trocar a pasta térmica', 'Medir a temperatura'],
    active: true,
  },
  {
    id: 'srv-rede',
    name: 'Instalação de rede Wi-Fi',
    description: 'Instalação e configuração do roteador, com teste de sinal nos ambientes.',
    priceCents: 29_000,
    modes: ['ONSITE'],
    addons: [{ id: 'add-ponto', name: 'Ponto de acesso extra (mão de obra)', priceCents: 9_000 }],
    checklist: ['Medir o sinal', 'Instalar e configurar', 'Trocar a senha padrão do roteador'],
    active: true,
  },
  {
    id: 'srv-email',
    name: 'Configuração de e-mail',
    description: 'Contas configuradas em até 4 aparelhos.',
    priceCents: 12_000,
    modes: ['REMOTE', 'ONSITE'],
    addons: [{ id: 'add-mensagens', name: 'Trazer mensagens antigas', priceCents: 8_000 }],
    checklist: ['Configurar as contas', 'Testar envio e recebimento'],
    active: true,
  },
  {
    id: 'srv-backup',
    name: 'Backup automático',
    description: 'Cópia automática em nuvem ou disco externo, com teste de restauração.',
    priceCents: 18_000,
    modes: ['REMOTE', 'ONSITE'],
    addons: [],
    checklist: ['Escolher as pastas com o cliente', 'Configurar', 'Testar a restauração'],
    active: true,
  },
];

type Step = [status: ServiceOrderStatus, at: string, text: string];

interface OrderSeed {
  number: number;
  clientId: string;
  itemId?: string;
  title?: string;
  description: string;
  mode?: ServiceOrder['mode'];
  photos?: string[];
  preferredTimes: string;
  createdAt: string;
  steps: Step[];
  quoted?: { items: LineItem[]; scope: string; acceptedAt: string };
  visit?: { technicianId: string; startsAt: string; createdAt: string };
  checklistDone?: number;
  report?: ServiceReport;
  extraNotices?: ServiceOrder['extraNotices'];
}

function order(data: OrderSeed): ServiceOrder {
  const item = catalog.find((entry) => entry.id === data.itemId);
  const mode = data.mode ?? 'ONSITE';
  const address = data.clientId === 'cli-ana' ? home : shop;
  const accepted = item
    ? {
        items: [{ name: item.name, priceCents: item.priceCents }],
        scope: item.description,
        acceptedAt: data.createdAt,
      }
    : data.quoted;
  return {
    id: `ped-${data.number}`,
    number: data.number,
    clientId: data.clientId,
    kind: item ? 'CATALOG' : 'DIAGNOSIS',
    title: item?.name ?? data.title ?? '',
    description: data.description,
    mode,
    address: mode === 'ONSITE' ? address : null,
    photos: data.photos ?? [],
    preferredTimes: data.preferredTimes,
    authorization: { accessGrantedAt: data.createdAt, backupNoticeAcceptedAt: data.createdAt },
    status: data.steps.at(-1)?.[0] ?? 'REQUESTED',
    snapshot: accepted ? { ...accepted, totalCents: sumCents(accepted.items) } : null,
    schedules: data.visit ? [{ id: `age-${data.number}`, ...data.visit }] : [],
    checklist: (item?.checklist ?? []).map((text, index) => ({
      text,
      done: index < (data.checklistDone ?? 0),
    })),
    extraNotices: data.extraNotices ?? [],
    reports: data.report ? [data.report] : [],
    cancellationRequest: null,
    history: [
      { at: data.createdAt, text: 'Pedido criado, com acesso e aviso de backup autorizados' },
      ...data.steps.map(([, at, text]) => ({ at, text })),
    ],
    createdAt: data.createdAt,
  };
}

const payment = (
  number: number,
  amountCents: number,
  createdAt: string,
  status: Payment['status'] = 'APPROVED',
): Payment => ({
  id: `pag-${number}`,
  orderId: `ped-${number}`,
  kind: 'INITIAL',
  amountCents,
  refundedCents: 0,
  method: status === 'APPROVED' ? 'PIX' : null,
  gatewayReference: status === 'APPROVED' ? `demo_ch_${number}` : null,
  status,
  createdAt,
});

const quote = (
  data: Pick<Quote, 'id' | 'orderId' | 'kind' | 'items' | 'scope' | 'status' | 'createdAt'>,
): Quote => ({ ...data, totalCents: sumCents(data.items) });

const PRICE = 'Preço do catálogo aceito';
const PAID = 'Pagamento aprovado';
const STARTED = 'Atendimento iniciado';
const FINISHED = 'Atendimento encerrado, aguardando confirmação do cliente';
const CONFIRMED = 'Conclusão confirmada pelo cliente';

const powerSupply = [
  { name: 'Diagnóstico', priceCents: 9_000 },
  { name: 'Troca da fonte, com peça', priceCents: 32_000 },
];

const base: DemoState = {
  users: [
    {
      id: 'cli-ana',
      roles: ['CLIENT'],
      name: 'Ana Ribeiro',
      email: 'ana@exemplo.com',
      personType: 'INDIVIDUAL',
      phone: '(11) 98888-0101',
      createdAt: '2026-08-14T12:00:00.000Z',
    },
    {
      id: 'cli-aurora',
      roles: ['CLIENT'],
      name: 'Marcos Teles',
      email: 'marcos@exemplo.com',
      personType: 'COMPANY',
      companyName: 'Padaria Aurora',
      phone: '(11) 97777-0202',
      createdAt: '2026-09-02T12:00:00.000Z',
    },
    {
      id: 'eq-bruna',
      roles: ['ADMIN', 'TECHNICIAN'],
      name: 'Bruna Sales',
      email: 'bruna@exemplo.com',
      personType: 'INDIVIDUAL',
      createdAt: '2026-06-01T12:00:00.000Z',
    },
    {
      id: 'eq-rafael',
      roles: ['TECHNICIAN'],
      name: 'Rafael Lima',
      email: 'rafael@exemplo.com',
      personType: 'INDIVIDUAL',
      createdAt: '2026-06-10T12:00:00.000Z',
    },
    {
      id: 'eq-joana',
      roles: ['TECHNICIAN'],
      name: 'Joana Prado',
      email: 'joana@exemplo.com',
      personType: 'INDIVIDUAL',
      createdAt: '2026-07-01T12:00:00.000Z',
    },
    {
      id: 'eq-igor',
      roles: ['TECHNICIAN'],
      name: 'Igor Matos',
      email: 'igor@exemplo.com',
      personType: 'INDIVIDUAL',
      createdAt: '2026-12-10T12:00:00.000Z',
    },
  ],
  team: [
    {
      userId: 'eq-bruna',
      status: 'ACTIVE',
      inviteToken: null,
      createdAt: '2026-11-03T12:00:00.000Z',
    },
    {
      userId: 'eq-rafael',
      status: 'ACTIVE',
      inviteToken: null,
      createdAt: '2026-11-04T12:00:00.000Z',
    },
    {
      userId: 'eq-joana',
      status: 'ACTIVE',
      inviteToken: null,
      createdAt: '2026-11-04T12:30:00.000Z',
    },
    {
      userId: 'eq-igor',
      status: 'INVITED',
      inviteToken: 'convite-exemplo',
      createdAt: '2026-12-14T13:00:00.000Z',
    },
  ],
  catalog,
  orders: [
    order({
      number: 1011,
      clientId: 'cli-aurora',
      title: 'Impressora de cupom parou de imprimir',
      description:
        'Liga e puxa o papel, mas sai em branco. Começou ontem depois de uma queda de luz.',
      photos: ['impressora.jpg'],
      preferredTimes: 'Qualquer dia antes das 11h',
      createdAt: '2026-12-16T13:10:00.000Z',
      steps: [],
    }),
    order({
      number: 1010,
      clientId: 'cli-ana',
      itemId: 'srv-limpeza',
      description: 'Notebook de 2021, esquenta e faz barulho.',
      preferredTimes: 'Sábado de manhã',
      createdAt: '2026-12-16T12:00:00.000Z',
      steps: [['AWAITING_PAYMENT', '2026-12-16T12:00:00.000Z', PRICE]],
    }),
    order({
      number: 1009,
      clientId: 'cli-ana',
      title: 'Computador liga, mas a tela fica preta',
      description: 'A luz acende e a ventoinha gira, mas não aparece nada. Já troquei o cabo.',
      photos: ['tela-preta.jpg'],
      preferredTimes: 'Dias úteis depois das 18h',
      createdAt: '2026-12-15T11:00:00.000Z',
      steps: [['QUOTE_SENT', '2026-12-15T14:20:00.000Z', 'Orçamento de R$ 260,00 enviado']],
    }),
    order({
      number: 1008,
      clientId: 'cli-aurora',
      itemId: 'srv-email',
      mode: 'REMOTE',
      description: 'Trocamos de provedor. São três computadores e um celular.',
      preferredTimes: 'Segunda ou terça, à tarde',
      createdAt: '2026-12-15T17:00:00.000Z',
      steps: [
        ['AWAITING_PAYMENT', '2026-12-15T17:00:00.000Z', PRICE],
        ['PAID', '2026-12-15T17:06:00.000Z', PAID],
      ],
    }),
    order({
      number: 1007,
      clientId: 'cli-aurora',
      itemId: 'srv-rede',
      description: 'O sinal cai perto do balcão dos fundos. São cerca de 90 m² em um andar.',
      preferredTimes: 'Depois das 14h',
      createdAt: '2026-12-14T15:00:00.000Z',
      steps: [
        ['AWAITING_PAYMENT', '2026-12-14T15:00:00.000Z', PRICE],
        ['PAID', '2026-12-14T15:08:00.000Z', PAID],
        ['SCHEDULED', '2026-12-14T18:00:00.000Z', 'Agendado, com Joana Prado'],
      ],
      visit: {
        technicianId: 'eq-joana',
        startsAt: '2026-12-18T17:00:00.000Z',
        createdAt: '2026-12-14T18:00:00.000Z',
      },
    }),
    order({
      number: 1006,
      clientId: 'cli-ana',
      itemId: 'srv-formatacao',
      description:
        'Computador de mesa com erros constantes. Preciso das pastas Documentos e Fotos.',
      preferredTimes: 'Quarta o dia todo',
      createdAt: '2026-12-11T12:00:00.000Z',
      steps: [
        ['AWAITING_PAYMENT', '2026-12-11T12:00:00.000Z', PRICE],
        ['PAID', '2026-12-11T12:05:00.000Z', PAID],
        ['SCHEDULED', '2026-12-11T16:00:00.000Z', 'Agendado, com Rafael Lima'],
        ['IN_PROGRESS', '2026-12-16T13:00:00.000Z', STARTED],
        ['IN_PROGRESS', '2026-12-16T14:30:00.000Z', 'Orçamento complementar de R$ 380,00 enviado'],
      ],
      visit: {
        technicianId: 'eq-rafael',
        startsAt: '2026-12-16T13:00:00.000Z',
        createdAt: '2026-12-11T16:00:00.000Z',
      },
      checklistDone: 2,
      extraNotices: [
        {
          id: 'avi-1',
          text: 'O disco está com defeito e não aguenta a reinstalação. Precisa trocar por um SSD.',
          status: 'QUOTED',
          createdAt: '2026-12-16T14:10:00.000Z',
        },
      ],
    }),
    order({
      number: 1005,
      clientId: 'cli-aurora',
      itemId: 'srv-backup',
      mode: 'REMOTE',
      description: 'Planilhas do caixa e notas fiscais.',
      preferredTimes: 'Manhãs',
      createdAt: '2026-12-10T12:00:00.000Z',
      steps: [
        ['AWAITING_PAYMENT', '2026-12-10T12:00:00.000Z', PRICE],
        ['PAID', '2026-12-10T12:03:00.000Z', PAID],
        ['SCHEDULED', '2026-12-10T14:00:00.000Z', 'Agendado, com Bruna Sales'],
        ['IN_PROGRESS', '2026-12-15T12:00:00.000Z', STARTED],
        ['AWAITING_CONFIRMATION', '2026-12-15T13:10:00.000Z', FINISHED],
      ],
      visit: {
        technicianId: 'eq-bruna',
        startsAt: '2026-12-15T12:00:00.000Z',
        createdAt: '2026-12-10T14:00:00.000Z',
      },
      checklistDone: 3,
      report: {
        technicianId: 'eq-bruna',
        summary:
          'Backup diário configurado às 22h para as pastas Caixa e Notas. Restauração testada.',
        recommendations: 'Deixar o computador ligado até as 22h30.',
        photos: [],
        createdAt: '2026-12-15T13:10:00.000Z',
      },
    }),
    order({
      number: 1004,
      clientId: 'cli-aurora',
      title: 'Computador do caixa desliga sozinho',
      description: 'Desliga no meio do expediente, duas ou três vezes por dia.',
      preferredTimes: 'Antes das 8h',
      createdAt: '2026-12-02T12:00:00.000Z',
      steps: [
        ['QUOTE_SENT', '2026-12-02T15:00:00.000Z', 'Orçamento de R$ 410,00 enviado'],
        ['AWAITING_PAYMENT', '2026-12-03T12:00:00.000Z', 'Orçamento aprovado'],
        ['PAID', '2026-12-03T12:04:00.000Z', PAID],
        ['SCHEDULED', '2026-12-03T14:00:00.000Z', 'Agendado, com Rafael Lima'],
        ['IN_PROGRESS', '2026-12-05T10:30:00.000Z', STARTED],
        ['AWAITING_CONFIRMATION', '2026-12-05T12:00:00.000Z', FINISHED],
        ['COMPLETED', '2026-12-05T13:00:00.000Z', CONFIRMED],
        ['DISPUTED', '2026-12-08T14:30:00.000Z', 'Reclamação aberta'],
      ],
      quoted: {
        items: powerSupply,
        scope: 'Diagnóstico e troca da fonte de alimentação, com peça inclusa.',
        acceptedAt: '2026-12-03T12:00:00.000Z',
      },
      visit: {
        technicianId: 'eq-rafael',
        startsAt: '2026-12-05T10:30:00.000Z',
        createdAt: '2026-12-03T14:00:00.000Z',
      },
      report: {
        technicianId: 'eq-rafael',
        summary:
          'Fonte com defeito trocada por uma de 500 W. Ficou ligado por uma hora sem falhas.',
        recommendations: 'Usar um filtro de linha.',
        photos: ['fonte-nova.jpg'],
        createdAt: '2026-12-05T12:00:00.000Z',
      },
    }),
    order({
      number: 1003,
      clientId: 'cli-ana',
      title: 'Recuperar fotos de um HD antigo',
      description: 'O HD faz um clique e não aparece no computador.',
      preferredTimes: 'Sem preferência',
      createdAt: '2026-11-25T12:00:00.000Z',
      steps: [
        ['QUOTE_SENT', '2026-11-25T18:00:00.000Z', 'Orçamento de R$ 900,00 enviado'],
        ['QUOTE_DECLINED', '2026-11-26T12:00:00.000Z', 'Orçamento recusado'],
      ],
    }),
    order({
      number: 1002,
      clientId: 'cli-aurora',
      itemId: 'srv-limpeza',
      description: 'Notebook do escritório.',
      preferredTimes: 'Qualquer horário',
      createdAt: '2026-11-24T12:00:00.000Z',
      steps: [
        ['AWAITING_PAYMENT', '2026-11-24T12:00:00.000Z', PRICE],
        ['CANCELLED', '2026-11-24T15:00:00.000Z', 'Cancelado pelo cliente'],
      ],
    }),
    order({
      number: 1001,
      clientId: 'cli-ana',
      itemId: 'srv-backup',
      mode: 'REMOTE',
      description: 'Fotos da família que estão só no computador.',
      preferredTimes: 'Noites',
      createdAt: '2026-11-20T12:00:00.000Z',
      steps: [
        ['AWAITING_PAYMENT', '2026-11-20T12:00:00.000Z', PRICE],
        ['PAID', '2026-11-20T12:04:00.000Z', PAID],
        ['SCHEDULED', '2026-11-20T14:00:00.000Z', 'Agendado, com Joana Prado'],
        ['IN_PROGRESS', '2026-11-21T21:00:00.000Z', STARTED],
        ['AWAITING_CONFIRMATION', '2026-11-21T22:15:00.000Z', FINISHED],
        ['COMPLETED', '2026-11-21T22:40:00.000Z', CONFIRMED],
      ],
      visit: {
        technicianId: 'eq-joana',
        startsAt: '2026-11-21T21:00:00.000Z',
        createdAt: '2026-11-20T14:00:00.000Z',
      },
      checklistDone: 3,
      report: {
        technicianId: 'eq-joana',
        summary: 'Cópia automática das fotos para a nuvem. Restauração testada com uma pasta.',
        recommendations: 'Conferir o espaço da nuvem a cada seis meses.',
        photos: [],
        createdAt: '2026-11-21T22:15:00.000Z',
      },
    }),
  ],
  quotes: [
    quote({
      id: 'orc-1006',
      orderId: 'ped-1006',
      kind: 'ADDITIONAL',
      items: [{ name: 'SSD de 480 GB, com instalação', priceCents: 38_000 }],
      scope: 'Troca do disco com defeito por um SSD novo, antes de reinstalar o sistema.',
      status: 'SENT',
      createdAt: '2026-12-16T14:30:00.000Z',
    }),
    quote({
      id: 'orc-1009',
      orderId: 'ped-1009',
      kind: 'INITIAL',
      items: [
        { name: 'Visita e diagnóstico', priceCents: 9_000 },
        { name: 'Limpeza e reencaixe das peças', priceCents: 17_000 },
      ],
      scope: 'Visita, testes de memória e vídeo, limpeza e reencaixe. Peças novas não incluídas.',
      status: 'SENT',
      createdAt: '2026-12-15T14:20:00.000Z',
    }),
    quote({
      id: 'orc-1004',
      orderId: 'ped-1004',
      kind: 'INITIAL',
      items: powerSupply,
      scope: 'Diagnóstico e troca da fonte de alimentação, com peça inclusa.',
      status: 'APPROVED',
      createdAt: '2026-12-02T15:00:00.000Z',
    }),
    quote({
      id: 'orc-1003',
      orderId: 'ped-1003',
      kind: 'INITIAL',
      items: [{ name: 'Tentativa de recuperação do HD', priceCents: 90_000 }],
      scope: 'Recuperação em bancada, sem garantia de resultado.',
      status: 'DECLINED',
      createdAt: '2026-11-25T18:00:00.000Z',
    }),
  ],
  payments: [
    payment(1010, 18_000, '2026-12-16T12:00:00.000Z', 'PENDING'),
    payment(1008, 12_000, '2026-12-15T17:06:00.000Z'),
    payment(1007, 29_000, '2026-12-14T15:08:00.000Z'),
    payment(1006, 22_000, '2026-12-11T12:05:00.000Z'),
    payment(1005, 18_000, '2026-12-10T12:03:00.000Z'),
    payment(1004, 41_000, '2026-12-03T12:04:00.000Z'),
    payment(1002, 18_000, '2026-11-24T12:00:00.000Z', 'DECLINED'),
    payment(1001, 18_000, '2026-11-20T12:04:00.000Z'),
  ],
  reviews: [
    {
      id: 'ava-1001',
      orderId: 'ped-1001',
      rating: 5,
      comment: 'Explicaram cada passo e testaram a restauração comigo.',
      createdAt: '2026-11-21T22:50:00.000Z',
    },
  ],
  complaints: [
    {
      id: 'rec-1004',
      orderId: 'ped-1004',
      reason: 'O problema voltou',
      description: 'Três dias depois da troca da fonte, o computador voltou a desligar sozinho.',
      status: 'OPEN',
      previousStatus: 'COMPLETED',
      resolution: null,
      createdAt: '2026-12-08T14:30:00.000Z',
    },
  ],
  audit: [
    {
      id: 'aud-1',
      authorId: 'eq-bruna',
      action: 'Orçamento complementar enviado',
      target: 'Pedido 1006',
      before: '—',
      after: 'R$ 380,00',
      createdAt: '2026-12-16T14:30:00.000Z',
    },
  ],
};

// ---------------------------------------------------------------- histórico

/**
 * Meses anteriores, para o painel administrativo ter o que mostrar: clientes fictícios com
 * atendimentos já concluídos (alguns cancelados com reembolso). Valores do catálogo de exemplo.
 */
const historyClients: DemoState['users'] = [
  ['carla', 'Carla Mendes', '(11) 96666-0303', '2026-08-20'],
  ['diego', 'Diego Rocha', null, '2026-08-27'],
  ['nunes', 'Paulo Nunes', '(11) 95555-0404', '2026-09-03', 'Escritório Nunes Contabilidade'],
  ['fernanda', 'Fernanda Alves', '(11) 94444-0505', '2026-09-18'],
  ['gustavo', 'Gustavo Pires', null, '2026-10-06'],
  ['helena', 'Helena Costa', '(11) 93333-0606', '2026-10-22'],
].map(([key, name, phone, day, companyName]) => ({
  id: `cli-${key}`,
  roles: ['CLIENT'],
  name: name!,
  email: `${key}@exemplo.com`,
  personType: companyName ? 'COMPANY' : 'INDIVIDUAL',
  ...(companyName && { companyName }),
  ...(phone && { phone }),
  createdAt: `${day}T12:00:00.000Z`,
}));

const HOUR = 3_600_000;
const at = (start: number, hours: number) => new Date(start + hours * HOUR).toISOString();
const ratings = [5, 5, 4, 5, 3, 5, 4];

const history = Array.from({ length: 42 }, (_, index) => {
  const number = 950 + index;
  const item = catalog[index % catalog.length]!;
  const client = historyClients[(index * 5) % historyClients.length]!;
  const technicianId = index % 2 ? 'eq-joana' : 'eq-rafael';
  // Um pedido a cada ~2,2 dias, de setembro até o começo de dezembro, em horário comercial.
  const start = Date.UTC(2026, 8, 5, 12) + Math.round(index * 2.2 * 24) * HOUR;
  const cancelled = index % 9 === 4;
  const steps: Step[] = cancelled
    ? [
        ['AWAITING_PAYMENT', at(start, 0), PRICE],
        ['PAID', at(start, 1), PAID],
        ['CANCELLED', at(start, 20), 'Cancelado pela Conectaê, com reembolso total'],
      ]
    : [
        ['AWAITING_PAYMENT', at(start, 0), PRICE],
        ['PAID', at(start, 1), PAID],
        [
          'SCHEDULED',
          at(start, 3),
          `Agendado com ${technicianId === 'eq-joana' ? 'Joana Prado' : 'Rafael Lima'}`,
        ],
        ['IN_PROGRESS', at(start, 48), STARTED],
        ['AWAITING_CONFIRMATION', at(start, 50), FINISHED],
        ['COMPLETED', at(start, 54), CONFIRMED],
      ];
  const created = order({
    number,
    clientId: client.id,
    itemId: item.id,
    description: 'Atendimento do histórico de exemplo.',
    preferredTimes: 'Horário comercial',
    createdAt: at(start, 0),
    steps,
    ...(!cancelled && {
      visit: { technicianId, startsAt: at(start, 48), createdAt: at(start, 3) },
      checklistDone: item.checklist.length,
      report: {
        technicianId,
        summary: 'Serviço feito conforme o combinado.',
        recommendations: '',
        photos: [],
        createdAt: at(start, 50),
      },
    }),
  });
  const pay: Payment = {
    ...payment(number, item.priceCents, at(start, 1)),
    method: index % 3 ? 'PIX' : 'CARD',
    ...(cancelled && { status: 'REFUNDED', refundedCents: item.priceCents }),
  };
  const review =
    !cancelled && index % 3 !== 2
      ? [
          {
            id: `ava-${number}`,
            orderId: created.id,
            rating: ratings[index % ratings.length]!,
            comment: '',
            createdAt: at(start, 56),
          },
        ]
      : [];
  return { order: created, payment: pay, review };
});

export const seed: DemoState = {
  ...base,
  users: [...base.users, ...historyClients],
  orders: [...base.orders, ...history.map((entry) => entry.order)],
  payments: [...base.payments, ...history.map((entry) => entry.payment)],
  reviews: [...base.reviews, ...history.flatMap((entry) => entry.review)],
};
