import type { Contract, DemoState, Payment, ProposalVersion } from './types';

/** Pessoas, categorias e percentuais fictícios, só para demonstrar as telas. */

// TODO: percentual real da comissão ainda não definido.
const EXAMPLE_COMMISSION_BPS = 1_000;

const homeAddress = {
  street: 'Rua das Acácias, 120, ap. 34',
  district: 'Pinheiros',
  city: 'São Paulo',
};
const shopAddress = { street: 'Avenida dos Ipês, 88', district: 'Centro', city: 'Guarulhos' };

const version = (
  number: number,
  author: ProposalVersion['author'],
  priceCents: number,
  leadTimeDays: number,
  scope: string,
  createdAt: string,
): ProposalVersion => ({ number, author, priceCents, leadTimeDays, scope, createdAt });

const contract = (
  data: Pick<
    Contract,
    'id' | 'requestId' | 'proposalId' | 'clientId' | 'professionalId' | 'status' | 'events'
  > & { scope: string; priceCents: number; leadTimeDays: number; acceptedAt: string },
  priceChanges: Contract['priceChanges'] = [],
): Contract => {
  const { scope, priceCents, leadTimeDays, acceptedAt, ...rest } = data;
  return {
    ...rest,
    snapshot: {
      scope,
      priceCents,
      leadTimeDays,
      commissionBps: EXAMPLE_COMMISSION_BPS,
      proposalVersion: 1,
      acceptedAt,
    },
    accessAuthorization: { grantedAt: acceptedAt, backupWarningAccepted: true },
    priceChanges,
  };
};

const paid = (id: string, contractId: string, amountCents: number, createdAt: string): Payment => ({
  id,
  contractId,
  kind: 'INITIAL',
  amountCents,
  refundedCents: 0,
  status: 'APPROVED',
  createdAt,
});

const ACCEPTED = 'Proposta aceita e acesso autorizado pelo cliente';
const DELIVERED = 'Serviço entregue, aguardando confirmação do cliente';

export const seed: DemoState = {
  globalCommissionBps: EXAMPLE_COMMISSION_BPS,
  users: [
    {
      id: 'cli-ana',
      role: 'CLIENT',
      name: 'Ana Ribeiro',
      email: 'ana@exemplo.com',
      personType: 'INDIVIDUAL',
    },
    {
      id: 'cli-aurora',
      role: 'CLIENT',
      name: 'Marcos Teles',
      email: 'marcos@exemplo.com',
      personType: 'COMPANY',
      companyName: 'Padaria Aurora',
    },
    {
      id: 'pro-rafael',
      role: 'PROFESSIONAL',
      name: 'Rafael Lima',
      email: 'rafael@exemplo.com',
      personType: 'INDIVIDUAL',
    },
    {
      id: 'pro-joana',
      role: 'PROFESSIONAL',
      name: 'Joana Prado',
      email: 'joana@exemplo.com',
      personType: 'INDIVIDUAL',
    },
    {
      id: 'pro-diego',
      role: 'PROFESSIONAL',
      name: 'Diego Sato',
      email: 'diego@exemplo.com',
      personType: 'COMPANY',
      companyName: 'Sato Redes',
    },
    {
      id: 'pro-camila',
      role: 'PROFESSIONAL',
      name: 'Camila Nunes',
      email: 'camila@exemplo.com',
      personType: 'INDIVIDUAL',
    },
    {
      id: 'pro-igor',
      role: 'PROFESSIONAL',
      name: 'Igor Matos',
      email: 'igor@exemplo.com',
      personType: 'INDIVIDUAL',
    },
    {
      id: 'adm-1',
      role: 'ADMIN',
      name: 'Equipe Conectaê',
      email: 'admin@exemplo.com',
      personType: 'INDIVIDUAL',
    },
  ],
  professionals: [
    {
      userId: 'pro-rafael',
      headline: 'Manutenção de notebooks e desktops',
      bio: 'Atendo casas e pequenos escritórios. Explico o que foi feito e entrego as peças trocadas.',
      city: 'São Paulo',
      categoryIds: ['cat-suporte', 'cat-manutencao'],
      status: 'APPROVED',
      documents: ['identidade.pdf', 'comprovante-residencia.pdf'],
    },
    {
      userId: 'pro-joana',
      headline: 'Suporte, backup e recuperação de dados',
      bio: 'Começo sempre pelo backup. Atendimento remoto no mesmo dia quando possível.',
      city: 'Osasco',
      categoryIds: ['cat-suporte', 'cat-manutencao', 'cat-backup'],
      status: 'APPROVED',
      documents: ['identidade.pdf', 'certificado-tecnico.pdf'],
    },
    {
      userId: 'pro-diego',
      headline: 'Redes e Wi-Fi para comércio',
      bio: 'Projeto, cabeamento e configuração de rede para lojas, clínicas e escritórios.',
      city: 'Guarulhos',
      categoryIds: ['cat-redes', 'cat-manutencao'],
      status: 'APPROVED',
      documents: ['contrato-social.pdf', 'identidade.pdf'],
    },
    {
      userId: 'pro-camila',
      headline: 'Suporte técnico para pequenas empresas',
      bio: 'Experiência com implantação de e-mail corporativo e atendimento a usuários.',
      city: 'Santo André',
      categoryIds: ['cat-suporte', 'cat-redes'],
      status: 'PENDING_REVIEW',
      documents: ['identidade.pdf', 'comprovante-residencia.pdf'],
    },
    {
      userId: 'pro-igor',
      headline: '',
      bio: '',
      city: '',
      categoryIds: [],
      status: 'INVITED',
      documents: [],
    },
  ],
  invites: [
    {
      id: 'inv-igor',
      token: 'convite-exemplo',
      name: 'Igor Matos',
      email: 'igor@exemplo.com',
      userId: 'pro-igor',
      status: 'SENT',
      createdAt: '2026-12-14T13:00:00Z',
    },
  ],
  // TODO: categorias exatas do lançamento ainda não definidas.
  categories: [
    {
      id: 'cat-suporte',
      name: 'Suporte técnico',
      description: 'Lentidão, erros, vírus, programas e e-mail',
      active: true,
      commissionBps: null,
    },
    {
      id: 'cat-manutencao',
      name: 'Manutenção de computadores',
      description: 'Limpeza, troca de peças, formatação',
      active: true,
      commissionBps: null,
    },
    {
      id: 'cat-redes',
      name: 'Redes e Wi-Fi',
      description: 'Sinal fraco, cabeamento, roteadores',
      active: true,
      commissionBps: null,
    },
    {
      id: 'cat-backup',
      name: 'Backup e recuperação',
      description: 'Cópias de segurança e arquivos perdidos',
      active: true,
      commissionBps: null,
    },
  ],
  requests: [
    {
      id: 'sol-email',
      clientId: 'cli-aurora',
      title: 'Configurar e-mail em quatro computadores',
      description:
        'Trocamos de provedor e precisamos configurar as contas e trazer as mensagens antigas.',
      categoryId: 'cat-suporte',
      mode: 'REMOTE',
      address: shopAddress,
      attachments: ['lista-de-contas.pdf'],
      status: 'OPEN',
      createdAt: '2026-12-15T19:40:00Z',
    },
    {
      id: 'sol-wifi',
      clientId: 'cli-aurora',
      title: 'Wi-Fi não chega ao fundo da loja',
      description:
        'O sinal cai perto do balcão dos fundos e a maquininha de cartão perde a conexão. São cerca de 90 m² em um andar.',
      categoryId: 'cat-redes',
      mode: 'ONSITE',
      address: shopAddress,
      attachments: [],
      status: 'OPEN',
      createdAt: '2026-12-15T17:05:00Z',
    },
    {
      id: 'sol-notebook',
      clientId: 'cli-ana',
      title: 'Notebook muito lento e esquentando',
      description:
        'Meu notebook demora uns dez minutos para abrir e esquenta bastante. Uso para trabalhar, então preciso dos arquivos intactos.',
      categoryId: 'cat-manutencao',
      mode: 'ONSITE',
      address: homeAddress,
      attachments: ['foto-notebook.jpg'],
      status: 'NEGOTIATING',
      createdAt: '2026-12-14T12:20:00Z',
    },
    {
      id: 'sol-formatacao',
      clientId: 'cli-ana',
      title: 'Formatar computador e reinstalar programas',
      description: 'Computador de mesa com erros constantes. Já tenho as licenças dos programas.',
      categoryId: 'cat-suporte',
      mode: 'ONSITE',
      address: homeAddress,
      attachments: [],
      status: 'CONTRACTED',
      createdAt: '2026-12-09T11:00:00Z',
    },
    {
      id: 'sol-caixa',
      clientId: 'cli-aurora',
      title: 'Computador do caixa desliga sozinho',
      description: 'Desliga no meio do expediente, duas ou três vezes por dia.',
      categoryId: 'cat-manutencao',
      mode: 'ONSITE',
      address: shopAddress,
      attachments: [],
      status: 'CONTRACTED',
      createdAt: '2026-12-03T11:00:00Z',
    },
    {
      id: 'sol-backup',
      clientId: 'cli-ana',
      title: 'Backup automático das fotos da família',
      description: 'Quero uma cópia automática das fotos que hoje estão só no computador.',
      categoryId: 'cat-backup',
      mode: 'REMOTE',
      address: homeAddress,
      attachments: [],
      status: 'CONTRACTED',
      createdAt: '2026-11-20T11:00:00Z',
    },
  ],
  proposals: [
    {
      id: 'prop-rafael',
      requestId: 'sol-notebook',
      professionalId: 'pro-rafael',
      status: 'SENT',
      versions: [
        version(
          1,
          'PROFESSIONAL',
          28_000,
          2,
          'Limpeza interna, troca da pasta térmica e revisão do sistema. Peças não incluídas.',
          '2026-12-14T15:10:00Z',
        ),
      ],
    },
    {
      id: 'prop-joana',
      requestId: 'sol-notebook',
      professionalId: 'pro-joana',
      status: 'COUNTERED',
      versions: [
        version(
          1,
          'PROFESSIONAL',
          36_000,
          1,
          'Backup completo antes de mexer, limpeza interna, pasta térmica e otimização.',
          '2026-12-14T16:30:00Z',
        ),
        version(
          2,
          'CLIENT',
          32_000,
          2,
          'Backup completo antes de mexer, limpeza interna, pasta térmica e otimização.',
          '2026-12-15T12:15:00Z',
        ),
        version(
          3,
          'PROFESSIONAL',
          33_000,
          2,
          'Backup completo antes de mexer, limpeza interna, pasta térmica e otimização. Revisão remota após 7 dias.',
          '2026-12-15T13:02:00Z',
        ),
      ],
    },
    {
      id: 'prop-diego',
      requestId: 'sol-notebook',
      professionalId: 'pro-diego',
      status: 'SENT',
      versions: [
        version(
          1,
          'PROFESSIONAL',
          24_000,
          4,
          'Limpeza interna e diagnóstico. Retirada e entrega no endereço.',
          '2026-12-15T12:45:00Z',
        ),
      ],
    },
    {
      id: 'prop-formatacao',
      requestId: 'sol-formatacao',
      professionalId: 'pro-rafael',
      status: 'ACCEPTED',
      versions: [
        version(
          1,
          'PROFESSIONAL',
          22_000,
          2,
          'Cópia dos arquivos, formatação, reinstalação do sistema e de até seis programas.',
          '2026-12-09T14:00:00Z',
        ),
      ],
    },
    {
      id: 'prop-caixa',
      requestId: 'sol-caixa',
      professionalId: 'pro-rafael',
      status: 'ACCEPTED',
      versions: [
        version(
          1,
          'PROFESSIONAL',
          41_000,
          2,
          'Diagnóstico e troca da fonte de alimentação, com peça inclusa.',
          '2026-12-03T14:00:00Z',
        ),
      ],
    },
    {
      id: 'prop-backup',
      requestId: 'sol-backup',
      professionalId: 'pro-joana',
      status: 'ACCEPTED',
      versions: [
        version(
          1,
          'PROFESSIONAL',
          18_000,
          1,
          'Configuração de backup automático em nuvem e em disco externo, com teste.',
          '2026-11-20T13:00:00Z',
        ),
      ],
    },
  ],
  messages: [
    {
      id: 'msg-1',
      proposalId: 'prop-joana',
      authorId: 'cli-ana',
      text: 'Oi! O backup inclui os arquivos da área de trabalho?',
      createdAt: '2026-12-15T12:10:00Z',
    },
    {
      id: 'msg-2',
      proposalId: 'prop-joana',
      authorId: 'pro-joana',
      text: 'Inclui, sim. Copio tudo antes de abrir o notebook e você confere comigo.',
      createdAt: '2026-12-15T12:58:00Z',
    },
  ],
  contracts: [
    contract(
      {
        id: 'con-formatacao',
        requestId: 'sol-formatacao',
        proposalId: 'prop-formatacao',
        clientId: 'cli-ana',
        professionalId: 'pro-rafael',
        status: 'IN_PROGRESS',
        scope: 'Cópia dos arquivos, formatação, reinstalação do sistema e de até seis programas.',
        priceCents: 22_000,
        leadTimeDays: 2,
        acceptedAt: '2026-12-10T13:00:00Z',
        events: [
          { at: '2026-12-10T13:00:00Z', text: ACCEPTED },
          { at: '2026-12-10T13:06:00Z', text: 'Pagamento aprovado' },
          { at: '2026-12-15T13:00:00Z', text: 'Serviço iniciado' },
        ],
      },
      [
        {
          id: 'extra-1',
          extraCents: 15_000,
          reason: 'O disco está com defeito. Valor da troca por um SSD de 480 GB.',
          status: 'PENDING',
          createdAt: '2026-12-15T18:20:00Z',
        },
      ],
    ),
    contract({
      id: 'con-caixa',
      requestId: 'sol-caixa',
      proposalId: 'prop-caixa',
      clientId: 'cli-aurora',
      professionalId: 'pro-rafael',
      status: 'DISPUTED',
      scope: 'Diagnóstico e troca da fonte de alimentação, com peça inclusa.',
      priceCents: 41_000,
      leadTimeDays: 2,
      acceptedAt: '2026-12-04T13:00:00Z',
      events: [
        { at: '2026-12-04T13:00:00Z', text: ACCEPTED },
        { at: '2026-12-04T13:05:00Z', text: 'Pagamento aprovado' },
        { at: '2026-12-05T13:00:00Z', text: 'Serviço iniciado' },
        { at: '2026-12-05T17:00:00Z', text: DELIVERED },
        { at: '2026-12-08T14:30:00Z', text: 'Reclamação aberta pelo cliente' },
      ],
    }),
    contract({
      id: 'con-backup',
      requestId: 'sol-backup',
      proposalId: 'prop-backup',
      clientId: 'cli-ana',
      professionalId: 'pro-joana',
      status: 'COMPLETED',
      scope: 'Configuração de backup automático em nuvem e em disco externo, com teste.',
      priceCents: 18_000,
      leadTimeDays: 1,
      acceptedAt: '2026-11-21T13:00:00Z',
      events: [
        { at: '2026-11-21T13:00:00Z', text: ACCEPTED },
        { at: '2026-11-21T13:04:00Z', text: 'Pagamento aprovado' },
        { at: '2026-11-21T14:00:00Z', text: 'Serviço iniciado' },
        { at: '2026-11-21T16:30:00Z', text: DELIVERED },
        { at: '2026-11-21T18:00:00Z', text: 'Conclusão confirmada pelo cliente' },
      ],
    }),
  ],
  payments: [
    paid('pag-formatacao', 'con-formatacao', 22_000, '2026-12-10T13:06:00Z'),
    paid('pag-caixa', 'con-caixa', 41_000, '2026-12-04T13:05:00Z'),
    paid('pag-backup', 'con-backup', 18_000, '2026-11-21T13:04:00Z'),
  ],
  reviews: [
    {
      id: 'ava-1',
      contractId: 'con-backup',
      authorId: 'cli-ana',
      targetId: 'pro-joana',
      rating: 5,
      comment: 'Explicou cada passo e testou a restauração comigo.',
      createdAt: '2026-11-21T18:10:00Z',
    },
  ],
  complaints: [
    {
      id: 'rec-caixa',
      contractId: 'con-caixa',
      authorId: 'cli-aurora',
      reason: 'O problema voltou',
      description: 'Três dias depois da troca da fonte, o computador voltou a desligar sozinho.',
      status: 'OPEN',
      createdAt: '2026-12-08T14:30:00Z',
    },
  ],
  audit: [
    {
      id: 'aud-1',
      authorId: 'adm-1',
      action: 'Convite criado',
      target: 'Igor Matos',
      before: '—',
      after: 'Convite enviado',
      createdAt: '2026-12-14T13:00:00Z',
    },
  ],
};
