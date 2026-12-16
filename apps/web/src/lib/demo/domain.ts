/**
 * Regras de negócio da demonstração: funções puras (estado, contexto, entrada) => novo estado.
 * Servem para as telas se comportarem como o produto. A validação que vale será a da API.
 */
import {
  canTransition,
  complaintTransitions,
  contractTransitions,
  formatCents,
  formatRate,
  paymentTransitions,
  professionalTransitions,
  proposalTransitions,
  serviceRequestTransitions,
  splitAmount,
  type ContractStatus,
  type PersonType,
  type ProfessionalStatus,
  type ProposalStatus,
  type Role,
  type ServiceRequestStatus,
  type TransitionMap,
} from '@conectae/shared';
import { complaintLabels, professionalLabels } from '@/lib/labels';
import type {
  Address,
  Contract,
  DemoState,
  Payment,
  Professional,
  Proposal,
  ServiceRequest,
  User,
} from './types';

export class DomainError extends Error {}

export interface Context {
  actorId: string | null;
  now: string;
  newId: () => string;
}

type State = DemoState;

function ensure(condition: unknown, message: string): asserts condition {
  if (!condition) throw new DomainError(message);
}

function move<S extends string>(map: TransitionMap<S>, from: S, to: S): S {
  ensure(canTransition(map, from, to), 'Esta ação não é possível na situação atual.');
  return to;
}

function find<T extends { id: string }>(list: readonly T[], id: string): T {
  const item = list.find((entry) => entry.id === id);
  ensure(item, 'Registro não encontrado.');
  return item;
}

const replace = <T extends { id: string }>(list: T[], next: T): T[] =>
  list.map((item) => (item.id === next.id ? next : item));

function actorWithRole(state: State, ctx: Context, role: Role): User {
  const user = state.users.find((item) => item.id === ctx.actorId);
  ensure(user?.role === role, 'Seu acesso não permite esta ação.');
  return user;
}

function approvedProfessional(state: State, ctx: Context): Professional {
  const user = actorWithRole(state, ctx, 'PROFESSIONAL');
  const professional = state.professionals.find((item) => item.userId === user.id);
  ensure(professional?.status === 'APPROVED', 'Só profissionais aprovados podem fazer isso.');
  return professional;
}

function audit(
  state: State,
  ctx: Context,
  entry: { action: string; target: string; before: string; after: string },
): State {
  const author = actorWithRole(state, ctx, 'ADMIN');
  return {
    ...state,
    audit: [{ id: ctx.newId(), authorId: author.id, createdAt: ctx.now, ...entry }, ...state.audit],
  };
}

// ---------------------------------------------------------------- consultas

const ADDRESS_VISIBLE: readonly ContractStatus[] = [
  'PAID',
  'IN_PROGRESS',
  'AWAITING_CONFIRMATION',
  'COMPLETED',
  'DISPUTED',
];

/** Solicitação como o profissional pode ver: rua e número só após a contratação paga. */
export type ProfessionalRequestView = Omit<ServiceRequest, 'address' | 'clientId'> & {
  area: string;
  fullAddress: string | null;
};

export const formatArea = (address: Address) => `${address.district}, ${address.city}`;
export const formatAddress = (address: Address) => `${address.street}, ${formatArea(address)}`;

export function viewRequestAsProfessional(
  state: State,
  professionalId: string,
  requestId: string,
): ProfessionalRequestView | null {
  const request = state.requests.find((item) => item.id === requestId);
  const professional = state.professionals.find((item) => item.userId === professionalId);
  if (!request || !professional) return null;
  const contract = state.contracts.find(
    (item) => item.requestId === requestId && item.professionalId === professionalId,
  );
  const involved = state.proposals.some(
    (item) => item.requestId === requestId && item.professionalId === professionalId,
  );
  const available =
    professional.status === 'APPROVED' &&
    professional.categoryIds.includes(request.categoryId) &&
    (request.status === 'OPEN' || request.status === 'NEGOTIATING');
  if (!involved && !available) return null;

  const canSeeAddress = contract !== undefined && ADDRESS_VISIBLE.includes(contract.status);
  return {
    id: request.id,
    title: request.title,
    description: request.description,
    categoryId: request.categoryId,
    mode: request.mode,
    attachments: request.attachments,
    status: request.status,
    createdAt: request.createdAt,
    area: formatArea(request.address),
    fullAddress: canSeeAddress && request.mode === 'ONSITE' ? formatAddress(request.address) : null,
  };
}

export function listOpportunities(state: State, professionalId: string): ProfessionalRequestView[] {
  return state.requests
    .filter(
      (request) =>
        (request.status === 'OPEN' || request.status === 'NEGOTIATING') &&
        !state.proposals.some(
          (item) => item.requestId === request.id && item.professionalId === professionalId,
        ),
    )
    .map((request) => viewRequestAsProfessional(state, professionalId, request.id))
    .filter((view) => view !== null);
}

export function latestVersion(proposal: Proposal) {
  const version = proposal.versions.at(-1);
  ensure(version, 'Proposta sem versões.');
  return version;
}

export const isProposalActive = (proposal: Proposal) =>
  proposal.status === 'SENT' || proposal.status === 'COUNTERED';

export function ratingOf(state: State, userId: string) {
  const reviews = state.reviews.filter((item) => item.targetId === userId);
  if (reviews.length === 0) return null;
  const total = reviews.reduce((sum, item) => sum + item.rating, 0);
  return { average: total / reviews.length, count: reviews.length };
}

export function contractAmounts(state: State, contract: Contract) {
  const paid = state.payments.filter(
    (item) =>
      item.contractId === contract.id &&
      (item.status === 'APPROVED' ||
        item.status === 'PARTIALLY_REFUNDED' ||
        item.status === 'REFUNDED'),
  );
  const grossCents = paid.reduce((sum, item) => sum + item.amountCents, 0);
  const refundedCents = paid.reduce((sum, item) => sum + item.refundedCents, 0);
  const extrasCents = contract.priceChanges
    .filter((item) => item.status === 'APPROVED')
    .reduce((sum, item) => sum + item.extraCents, 0);
  const netCents = grossCents - refundedCents;
  return {
    totalCents: contract.snapshot.priceCents + extrasCents,
    grossCents,
    refundedCents,
    netCents,
    ...splitAmount(netCents, contract.snapshot.commissionBps),
  };
}

export const commissionFor = (state: State, categoryId: string) =>
  find(state.categories, categoryId).commissionBps ?? state.globalCommissionBps;

// ---------------------------------------------------------------- contas

export function registerClient(
  state: State,
  input: { id: string; name: string; email: string; personType: PersonType; companyName?: string },
): State {
  const email = input.email.toLowerCase();
  ensure(!state.users.some((item) => item.email === email), 'Já existe uma conta com este e-mail.');
  return { ...state, users: [...state.users, { ...input, email, role: 'CLIENT' }] };
}

export interface InviteProfile {
  headline: string;
  bio: string;
  city: string;
  categoryIds: string[];
  documents: string[];
}

export function acceptInvite(state: State, token: string, profile: InviteProfile): State {
  const invite = state.invites.find((item) => item.token === token);
  ensure(invite?.status === 'SENT', 'Este convite não é mais válido.');
  return {
    ...state,
    invites: replace(state.invites, { ...invite, status: 'ACCEPTED' }),
    professionals: state.professionals.map((item) =>
      item.userId === invite.userId
        ? {
            ...item,
            ...profile,
            status: move(professionalTransitions, item.status, 'PENDING_REVIEW'),
          }
        : item,
    ),
  };
}

// ---------------------------------------------------------------- solicitações

export type RequestInput = Omit<ServiceRequest, 'clientId' | 'status' | 'createdAt'> & {
  publish: boolean;
};

export function createRequest(state: State, ctx: Context, input: RequestInput): State {
  const client = actorWithRole(state, ctx, 'CLIENT');
  ensure(find(state.categories, input.categoryId).active, 'Esta categoria não está disponível.');
  const { publish, ...data } = input;
  const request: ServiceRequest = {
    ...data,
    clientId: client.id,
    status: publish ? move(serviceRequestTransitions, 'DRAFT', 'OPEN') : 'DRAFT',
    createdAt: ctx.now,
  };
  return { ...state, requests: [request, ...state.requests] };
}

function moveRequest(state: State, requestId: string, to: ServiceRequestStatus): State {
  const request = find(state.requests, requestId);
  const status = move(serviceRequestTransitions, request.status, to);
  return { ...state, requests: replace(state.requests, { ...request, status }) };
}

function ownRequest(state: State, ctx: Context, requestId: string): ServiceRequest {
  const client = actorWithRole(state, ctx, 'CLIENT');
  const request = find(state.requests, requestId);
  ensure(request.clientId === client.id, 'Esta solicitação pertence a outra pessoa.');
  return request;
}

export function publishRequest(state: State, ctx: Context, requestId: string): State {
  ownRequest(state, ctx, requestId);
  return moveRequest(state, requestId, 'OPEN');
}

function declineActive(state: State, requestId: string): State {
  return {
    ...state,
    proposals: state.proposals.map((item) =>
      item.requestId === requestId && isProposalActive(item)
        ? { ...item, status: move(proposalTransitions, item.status, 'DECLINED') }
        : item,
    ),
  };
}

export function cancelRequest(state: State, ctx: Context, requestId: string): State {
  ownRequest(state, ctx, requestId);
  return declineActive(moveRequest(state, requestId, 'CANCELLED'), requestId);
}

// ---------------------------------------------------------------- propostas

export interface Terms {
  priceCents: number;
  leadTimeDays: number;
  scope: string;
}

/** Valida e copia só os campos negociáveis. */
function checkedTerms({ priceCents, leadTimeDays, scope }: Terms): Terms {
  ensure(Number.isSafeInteger(priceCents) && priceCents > 0, 'Informe um valor maior que zero.');
  ensure(Number.isInteger(leadTimeDays) && leadTimeDays > 0, 'Informe o prazo.');
  ensure(scope.trim(), 'Descreva o que está incluído.');
  return { priceCents, leadTimeDays, scope: scope.trim() };
}

export function sendProposal(
  state: State,
  ctx: Context,
  input: Terms & { id: string; requestId: string },
): State {
  const professional = approvedProfessional(state, ctx);
  const request = find(state.requests, input.requestId);
  ensure(
    professional.categoryIds.includes(request.categoryId),
    'Você não atua na categoria desta solicitação.',
  );
  ensure(
    request.status === 'OPEN' || request.status === 'NEGOTIATING',
    'Esta solicitação não recebe mais propostas.',
  );
  ensure(
    !state.proposals.some(
      (item) => item.requestId === request.id && item.professionalId === professional.userId,
    ),
    'Você já enviou uma proposta para esta solicitação.',
  );
  const terms = checkedTerms(input);
  const next = request.status === 'OPEN' ? moveRequest(state, request.id, 'NEGOTIATING') : state;
  const proposal: Proposal = {
    id: input.id,
    requestId: request.id,
    professionalId: professional.userId,
    status: 'SENT',
    versions: [{ ...terms, number: 1, author: 'PROFESSIONAL', createdAt: ctx.now }],
  };
  return { ...next, proposals: [...next.proposals, proposal] };
}

function sideOf(state: State, ctx: Context, proposal: Proposal): 'CLIENT' | 'PROFESSIONAL' {
  const user = state.users.find((item) => item.id === ctx.actorId);
  if (user?.role === 'PROFESSIONAL') {
    const professional = approvedProfessional(state, ctx);
    ensure(proposal.professionalId === professional.userId, 'Esta proposta é de outra pessoa.');
    return 'PROFESSIONAL';
  }
  ownRequest(state, ctx, proposal.requestId);
  return 'CLIENT';
}

export function counterProposal(
  state: State,
  ctx: Context,
  proposalId: string,
  terms: Terms,
): State {
  const proposal = find(state.proposals, proposalId);
  const author = sideOf(state, ctx, proposal);
  const version = {
    ...checkedTerms(terms),
    number: proposal.versions.length + 1,
    author,
    createdAt: ctx.now,
  };
  return {
    ...state,
    proposals: replace(state.proposals, {
      ...proposal,
      status: move(proposalTransitions, proposal.status, 'COUNTERED'),
      versions: [...proposal.versions, version],
    }),
  };
}

/** O profissional concorda com os termos do cliente: vira nova versão, que o cliente confirma. */
export function agreeWithClientTerms(state: State, ctx: Context, proposalId: string): State {
  const proposal = find(state.proposals, proposalId);
  ensure(sideOf(state, ctx, proposal) === 'PROFESSIONAL', 'Ação exclusiva do profissional.');
  const version = latestVersion(proposal);
  ensure(version.author === 'CLIENT', 'Não há contraproposta do cliente para aceitar.');
  return counterProposal(state, ctx, proposalId, version);
}

function closeProposal(state: State, proposalId: string, to: ProposalStatus): State {
  const proposal = find(state.proposals, proposalId);
  const status = move(proposalTransitions, proposal.status, to);
  return { ...state, proposals: replace(state.proposals, { ...proposal, status }) };
}

export function declineProposal(state: State, ctx: Context, proposalId: string): State {
  const side = sideOf(state, ctx, find(state.proposals, proposalId));
  ensure(side === 'CLIENT', 'Só o cliente pode recusar a proposta.');
  return closeProposal(state, proposalId, 'DECLINED');
}

export function withdrawProposal(state: State, ctx: Context, proposalId: string): State {
  const side = sideOf(state, ctx, find(state.proposals, proposalId));
  ensure(side === 'PROFESSIONAL', 'Só o profissional pode retirar a proposta.');
  return closeProposal(state, proposalId, 'WITHDRAWN');
}

export function acceptProposal(
  state: State,
  ctx: Context,
  input: {
    proposalId: string;
    contractId: string;
    accessAuthorized: boolean;
    backupWarningAccepted: boolean;
  },
): State {
  const proposal = find(state.proposals, input.proposalId);
  const request = ownRequest(state, ctx, proposal.requestId);
  const version = latestVersion(proposal);
  ensure(
    version.author === 'PROFESSIONAL',
    'Aguarde o profissional responder à sua contraproposta.',
  );
  const professional = state.professionals.find((item) => item.userId === proposal.professionalId);
  ensure(professional?.status === 'APPROVED', 'Este profissional não está disponível no momento.');
  ensure(
    input.accessAuthorized && input.backupWarningAccepted,
    'Autorize o acesso e confirme o aviso de backup para contratar.',
  );
  const contract: Contract = {
    id: input.contractId,
    requestId: request.id,
    proposalId: proposal.id,
    clientId: request.clientId,
    professionalId: proposal.professionalId,
    status: 'AWAITING_PAYMENT',
    snapshot: Object.freeze({
      scope: version.scope,
      priceCents: version.priceCents,
      leadTimeDays: version.leadTimeDays,
      commissionBps: commissionFor(state, request.categoryId),
      proposalVersion: version.number,
      acceptedAt: ctx.now,
    }),
    accessAuthorization: { grantedAt: ctx.now, backupWarningAccepted: true },
    priceChanges: [],
    events: [{ at: ctx.now, text: 'Proposta aceita e acesso autorizado pelo cliente' }],
  };
  const accepted = closeProposal(state, proposal.id, 'ACCEPTED');
  const next = declineActive(moveRequest(accepted, request.id, 'CONTRACTED'), request.id);
  return {
    ...next,
    contracts: [contract, ...next.contracts],
    payments: [newPayment(ctx, contract.id, 'INITIAL', version.priceCents), ...next.payments],
  };
}

export function sendMessage(state: State, ctx: Context, proposalId: string, text: string): State {
  const proposal = find(state.proposals, proposalId);
  const side = sideOf(state, ctx, proposal);
  ensure(text.trim(), 'Escreva uma mensagem.');
  const authorId =
    side === 'PROFESSIONAL'
      ? proposal.professionalId
      : find(state.requests, proposal.requestId).clientId;
  return {
    ...state,
    messages: [
      ...state.messages,
      { id: ctx.newId(), proposalId, authorId, text: text.trim(), createdAt: ctx.now },
    ],
  };
}

// ---------------------------------------------------------------- contratações

function newPayment(
  ctx: Context,
  contractId: string,
  kind: Payment['kind'],
  amountCents: number,
): Payment {
  return {
    id: ctx.newId(),
    contractId,
    kind,
    amountCents,
    refundedCents: 0,
    status: 'PENDING',
    createdAt: ctx.now,
  };
}

function moveContract(
  state: State,
  ctx: Context,
  contractId: string,
  to: ContractStatus,
  text: string,
): State {
  const contract = find(state.contracts, contractId);
  return {
    ...state,
    contracts: replace(state.contracts, {
      ...contract,
      status: move(contractTransitions, contract.status, to),
      events: [...contract.events, { at: ctx.now, text }],
    }),
  };
}

function clientContract(state: State, ctx: Context, contractId: string): Contract {
  const client = actorWithRole(state, ctx, 'CLIENT');
  const contract = find(state.contracts, contractId);
  ensure(contract.clientId === client.id, 'Esta contratação pertence a outra pessoa.');
  return contract;
}

function professionalContract(state: State, ctx: Context, contractId: string): Contract {
  const professional = approvedProfessional(state, ctx);
  const contract = find(state.contracts, contractId);
  ensure(contract.professionalId === professional.userId, 'Esta contratação é de outra pessoa.');
  return contract;
}

export const isContractActive = (contract: Contract) =>
  contract.status === 'PAID' ||
  contract.status === 'IN_PROGRESS' ||
  contract.status === 'AWAITING_CONFIRMATION';

export function payContract(
  state: State,
  ctx: Context,
  paymentId: string,
  outcome: 'APPROVED' | 'DECLINED',
): State {
  const payment = find(state.payments, paymentId);
  const contract = clientContract(state, ctx, payment.contractId);
  ensure(
    payment.kind === 'INITIAL'
      ? contract.status === 'AWAITING_PAYMENT'
      : isContractActive(contract),
    'Esta cobrança não pode ser paga na situação atual.',
  );
  const status = move(paymentTransitions, payment.status, outcome);
  const next = { ...state, payments: replace(state.payments, { ...payment, status }) };
  if (outcome === 'DECLINED') {
    // A tentativa recusada fica no histórico; o cliente tenta de novo em outra cobrança.
    const retry = newPayment(ctx, contract.id, payment.kind, payment.amountCents);
    return { ...next, payments: [retry, ...next.payments] };
  }
  return payment.kind === 'INITIAL'
    ? moveContract(next, ctx, contract.id, 'PAID', 'Pagamento aprovado')
    : next;
}

export function cancelContract(state: State, ctx: Context, contractId: string): State {
  const user = state.users.find((item) => item.id === ctx.actorId);
  const contract =
    user?.role === 'PROFESSIONAL'
      ? professionalContract(state, ctx, contractId)
      : clientContract(state, ctx, contractId);
  // TODO: cancelamento após o pagamento depende da política de reembolso, ainda não definida.
  ensure(
    contract.status === 'AWAITING_PAYMENT',
    'Depois do pagamento, o cancelamento é tratado por reclamação.',
  );
  return moveContract(state, ctx, contractId, 'CANCELLED', 'Cancelada antes do pagamento');
}

export function startWork(state: State, ctx: Context, contractId: string): State {
  professionalContract(state, ctx, contractId);
  return moveContract(state, ctx, contractId, 'IN_PROGRESS', 'Serviço iniciado');
}

function ensureNothingPending(state: State, contract: Contract) {
  ensure(
    !contract.priceChanges.some((item) => item.status === 'PENDING'),
    'Há um valor adicional aguardando resposta do cliente.',
  );
  ensure(
    !state.payments.some((item) => item.contractId === contract.id && item.status === 'PENDING'),
    'Há uma cobrança adicional aguardando pagamento.',
  );
}

export function finishWork(state: State, ctx: Context, contractId: string): State {
  ensureNothingPending(state, professionalContract(state, ctx, contractId));
  const text = 'Serviço entregue, aguardando confirmação do cliente';
  return moveContract(state, ctx, contractId, 'AWAITING_CONFIRMATION', text);
}

export function confirmCompletion(state: State, ctx: Context, contractId: string): State {
  ensureNothingPending(state, clientContract(state, ctx, contractId));
  return moveContract(state, ctx, contractId, 'COMPLETED', 'Conclusão confirmada pelo cliente');
}

export function requestExtra(
  state: State,
  ctx: Context,
  input: { contractId: string; extraCents: number; reason: string },
): State {
  const contract = professionalContract(state, ctx, input.contractId);
  ensure(
    contract.status === 'PAID' || contract.status === 'IN_PROGRESS',
    'Só é possível pedir valor adicional durante o serviço.',
  );
  ensure(
    !contract.priceChanges.some((item) => item.status === 'PENDING'),
    'Já existe um pedido aguardando resposta.',
  );
  const { extraCents } = input;
  ensure(Number.isSafeInteger(extraCents) && extraCents > 0, 'Informe um valor maior que zero.');
  const reason = input.reason.trim();
  ensure(reason, 'Explique o motivo do valor adicional.');
  return {
    ...state,
    contracts: replace(state.contracts, {
      ...contract,
      priceChanges: [
        ...contract.priceChanges,
        { id: ctx.newId(), extraCents, reason, status: 'PENDING', createdAt: ctx.now },
      ],
    }),
  };
}

export function answerExtra(
  state: State,
  ctx: Context,
  input: { contractId: string; changeId: string; approve: boolean },
): State {
  const contract = clientContract(state, ctx, input.contractId);
  ensure(isContractActive(contract), 'Esta contratação não está em andamento.');
  const change = find(contract.priceChanges, input.changeId);
  ensure(change.status === 'PENDING', 'Este pedido já foi respondido.');
  const answer = input.approve ? 'aprovado' : 'recusado';
  const text = `Valor adicional de ${formatCents(change.extraCents)} ${answer} pelo cliente`;
  return {
    ...state,
    contracts: replace(state.contracts, {
      ...contract,
      priceChanges: replace(contract.priceChanges, {
        ...change,
        status: input.approve ? 'APPROVED' : 'REJECTED',
      }),
      events: [...contract.events, { at: ctx.now, text }],
    }),
    payments: input.approve
      ? [newPayment(ctx, contract.id, 'EXTRA', change.extraCents), ...state.payments]
      : state.payments,
  };
}

export function addReview(
  state: State,
  ctx: Context,
  input: { contractId: string; rating: number; comment: string },
): State {
  const isClient = find(state.contracts, input.contractId).clientId === ctx.actorId;
  const contract = isClient
    ? clientContract(state, ctx, input.contractId)
    : professionalContract(state, ctx, input.contractId);
  const { clientId, professionalId } = contract;
  const authorId = isClient ? clientId : professionalId;
  ensure(contract.status === 'COMPLETED', 'A avaliação só abre depois da conclusão.');
  ensure(
    !state.reviews.some((item) => item.contractId === contract.id && item.authorId === authorId),
    'Você já avaliou esta contratação.',
  );
  ensure(
    Number.isInteger(input.rating) && input.rating >= 1 && input.rating <= 5,
    'Escolha uma nota de 1 a 5.',
  );
  const review = {
    id: ctx.newId(),
    contractId: contract.id,
    authorId,
    targetId: isClient ? professionalId : clientId,
    rating: input.rating,
    comment: input.comment.trim(),
    createdAt: ctx.now,
  };
  return { ...state, reviews: [review, ...state.reviews] };
}

export function openComplaint(
  state: State,
  ctx: Context,
  input: { contractId: string; reason: string; description: string },
): State {
  const { id: contractId, clientId } = clientContract(state, ctx, input.contractId);
  const next = moveContract(state, ctx, contractId, 'DISPUTED', 'Reclamação aberta pelo cliente');
  return {
    ...next,
    complaints: [
      { ...input, id: ctx.newId(), authorId: clientId, status: 'OPEN', createdAt: ctx.now },
      ...next.complaints,
    ],
  };
}

// ---------------------------------------------------------------- administração

export function inviteProfessional(
  state: State,
  ctx: Context,
  input: { name: string; email: string },
): State {
  const email = input.email.toLowerCase();
  ensure(
    !state.users.some((item) => item.email === email),
    'Já existe uma conta ou convite com este e-mail.',
  );
  const userId = ctx.newId();
  const { name } = input;
  const next: State = {
    ...state,
    users: [
      ...state.users,
      { id: userId, role: 'PROFESSIONAL', name, email, personType: 'INDIVIDUAL' },
    ],
    professionals: [
      ...state.professionals,
      {
        userId,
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
        id: ctx.newId(),
        token: ctx.newId(),
        name,
        email,
        userId,
        status: 'SENT',
        createdAt: ctx.now,
      },
      ...state.invites,
    ],
  };
  return audit(next, ctx, {
    action: 'Convite criado',
    target: name,
    before: '—',
    after: professionalLabels.INVITED.text,
  });
}

export function setProfessionalStatus(
  state: State,
  ctx: Context,
  input: { userId: string; status: ProfessionalStatus; reason?: string },
): State {
  const professional = state.professionals.find((item) => item.userId === input.userId);
  ensure(professional, 'Profissional não encontrado.');
  ensure(input.status !== 'PENDING_REVIEW', 'O envio para análise é feito pelo convite.');
  const status = move(professionalTransitions, professional.status, input.status);
  const reason = input.reason?.trim();
  ensure(status === 'APPROVED' || reason, 'Informe o motivo.');
  const next: State = {
    ...state,
    professionals: state.professionals.map((item) =>
      item.userId === input.userId ? { ...item, status } : item,
    ),
    invites: state.invites.map((item) =>
      item.userId === input.userId && item.status === 'SENT'
        ? { ...item, status: 'REVOKED' }
        : item,
    ),
  };
  return audit(next, ctx, {
    action: 'Situação do profissional alterada',
    target: find(state.users, input.userId).name,
    before: professionalLabels[professional.status].text,
    after: professionalLabels[status].text + (reason ? ` (${reason})` : ''),
  });
}

/** categoryId null altera a comissão global; rateBps null volta a categoria para a global. */
export function setCommission(
  state: State,
  ctx: Context,
  categoryId: string | null,
  rateBps: number | null,
): State {
  ensure(
    rateBps === null || (Number.isInteger(rateBps) && rateBps >= 0 && rateBps <= 10_000),
    'A comissão deve ficar entre 0% e 100%.',
  );
  const text = (value: number | null) => (value === null ? 'Usa a global' : formatRate(value));
  const action = 'Comissão alterada';
  if (categoryId === null) {
    ensure(rateBps !== null, 'Informe a comissão global.');
    return audit({ ...state, globalCommissionBps: rateBps }, ctx, {
      action,
      target: 'Global',
      before: text(state.globalCommissionBps),
      after: text(rateBps),
    });
  }
  const category = find(state.categories, categoryId);
  const categories = replace(state.categories, { ...category, commissionBps: rateBps });
  return audit({ ...state, categories }, ctx, {
    action,
    target: category.name,
    before: text(category.commissionBps),
    after: text(rateBps),
  });
}

export function addCategory(
  state: State,
  ctx: Context,
  input: { name: string; description: string },
): State {
  ensure(
    !state.categories.some((item) => item.name.toLowerCase() === input.name.toLowerCase()),
    'Já existe uma categoria com este nome.',
  );
  const category = { ...input, id: ctx.newId(), active: true, commissionBps: null };
  return audit({ ...state, categories: [...state.categories, category] }, ctx, {
    action: 'Categoria criada',
    target: input.name,
    before: '—',
    after: 'Ativa',
  });
}

export function toggleCategory(state: State, ctx: Context, categoryId: string): State {
  const category = find(state.categories, categoryId);
  const text = (active: boolean) => (active ? 'Ativa' : 'Inativa');
  const categories = replace(state.categories, { ...category, active: !category.active });
  return audit({ ...state, categories }, ctx, {
    action: 'Categoria alterada',
    target: category.name,
    before: text(category.active),
    after: text(!category.active),
  });
}

export function startComplaintReview(state: State, ctx: Context, complaintId: string): State {
  const complaint = find(state.complaints, complaintId);
  const status = move(complaintTransitions, complaint.status, 'UNDER_REVIEW');
  const complaints = replace(state.complaints, { ...complaint, status });
  return audit({ ...state, complaints }, ctx, {
    action: 'Análise de reclamação iniciada',
    target: complaint.reason,
    before: complaintLabels[complaint.status].text,
    after: complaintLabels[status].text,
  });
}

function refund(state: State, contractId: string, amountCents: number): State {
  let remaining = amountCents;
  const payments = state.payments.map((item) => {
    if (item.contractId !== contractId || remaining === 0) return item;
    if (item.status !== 'APPROVED' && item.status !== 'PARTIALLY_REFUNDED') return item;
    const part = Math.min(remaining, item.amountCents - item.refundedCents);
    remaining -= part;
    const refundedCents = item.refundedCents + part;
    const to = refundedCents === item.amountCents ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
    return { ...item, refundedCents, status: move(paymentTransitions, item.status, to) };
  });
  ensure(remaining === 0, 'O reembolso é maior que o valor pago.');
  return { ...state, payments };
}

export type ComplaintOutcome = 'RESUME' | 'PARTIAL_REFUND' | 'FULL_REFUND' | 'REJECT';

export function resolveComplaint(
  state: State,
  ctx: Context,
  input: {
    complaintId: string;
    outcome: ComplaintOutcome;
    refundCents?: number;
    resolution: string;
  },
): State {
  const complaint = find(state.complaints, input.complaintId);
  const { contractId } = complaint;
  const resolution = input.resolution.trim();
  ensure(resolution, 'Explique a decisão.');
  const status = move(
    complaintTransitions,
    complaint.status,
    input.outcome === 'REJECT' ? 'REJECTED' : 'RESOLVED',
  );
  const { netCents } = contractAmounts(state, find(state.contracts, contractId));
  let refundCents = 0;
  let contractStatus: ContractStatus = 'IN_PROGRESS';
  if (input.outcome === 'FULL_REFUND') {
    refundCents = netCents;
    contractStatus = 'CANCELLED';
  } else if (input.outcome === 'PARTIAL_REFUND') {
    refundCents = input.refundCents ?? 0;
    contractStatus = 'COMPLETED';
    ensure(
      Number.isSafeInteger(refundCents) && refundCents > 0 && refundCents < netCents,
      `O reembolso parcial deve ser maior que zero e menor que ${formatCents(netCents)}.`,
    );
  }
  const refundText = refundCents > 0 ? `, reembolso de ${formatCents(refundCents)}` : '';
  const next = moveContract(
    refund(state, contractId, refundCents),
    ctx,
    contractId,
    contractStatus,
    `Reclamação encerrada${refundText}`,
  );
  const complaints = replace(next.complaints, { ...complaint, status, resolution });
  return audit({ ...next, complaints }, ctx, {
    action: 'Reclamação encerrada',
    target: complaint.reason,
    before: complaintLabels[complaint.status].text,
    after: `${complaintLabels[status].text}${refundText}`,
  });
}
