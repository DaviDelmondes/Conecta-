/**
 * Regras de negócio da demonstração: funções puras (estado, contexto, entrada) => novo estado.
 * Servem para as telas se comportarem como o produto. A validação que vale será a da API.
 */
import {
  canTransition,
  complaintTransitions,
  formatCents,
  paymentTransitions,
  quoteTransitions,
  serviceOrderTransitions,
  sumCents,
  teamMemberTransitions,
  type PersonType,
  type Role,
  type ServiceMode,
  type ServiceOrderStatus,
  type TeamMemberStatus,
  type TransitionMap,
} from '@conectae/shared';
import { complaintLabels, formatVisit, memberLabels, orderLabels } from '@/lib/labels';
import type {
  Address,
  CatalogItem,
  Complaint,
  DemoState,
  ExtraNotice,
  LineItem,
  Payment,
  PaymentMethod,
  PriceSnapshot,
  Quote,
  ServiceOrder,
  User,
} from './model';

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

const withOrder = (state: State, order: ServiceOrder): State => ({
  ...state,
  orders: replace(state.orders, order),
});

// ---------------------------------------------------------------- permissões

export const isActiveMember = (state: State, userId: string) =>
  state.team.some((item) => item.userId === userId && item.status === 'ACTIVE');

function actorWithRole(state: State, ctx: Context, role: Role): User {
  const user = state.users.find((item) => item.id === ctx.actorId);
  ensure(user && user.roles.includes(role), 'Seu acesso não permite esta ação.');
  ensure(role === 'CLIENT' || isActiveMember(state, user.id), 'Seu acesso não está ativo.');
  return user;
}

function clientOrder(state: State, ctx: Context, orderId: string): ServiceOrder {
  const client = actorWithRole(state, ctx, 'CLIENT');
  const order = find(state.orders, orderId);
  ensure(order.clientId === client.id, 'Este pedido pertence a outra pessoa.');
  return order;
}

export const currentSchedule = (order: ServiceOrder) => order.schedules.at(-1) ?? null;

function technicianOrder(state: State, ctx: Context, orderId: string): ServiceOrder {
  const technician = actorWithRole(state, ctx, 'TECHNICIAN');
  const order = find(state.orders, orderId);
  ensure(
    currentSchedule(order)?.technicianId === technician.id,
    'Este atendimento não está atribuído a você.',
  );
  return order;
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

export const formatArea = (address: Address) => `${address.district}, ${address.city}`;
export const formatAddress = (address: Address) => `${address.street}, ${formatArea(address)}`;
export const orderTitle = (order: ServiceOrder) => `Pedido ${order.number}`;

export const pendingQuote = (state: State, orderId: string) =>
  state.quotes.find((item) => item.orderId === orderId && item.status === 'SENT') ?? null;

export const pendingPayment = (state: State, orderId: string) =>
  state.payments.find((item) => item.orderId === orderId && item.status === 'PENDING') ?? null;

export function orderAmounts(state: State, order: ServiceOrder) {
  const additionalCents = state.quotes
    .filter(
      (item) =>
        item.orderId === order.id && item.kind === 'ADDITIONAL' && item.status === 'APPROVED',
    )
    .reduce((total, item) => total + item.totalCents, 0);
  const paid = state.payments.filter(
    (item) =>
      item.orderId === order.id &&
      (item.status === 'APPROVED' ||
        item.status === 'PARTIALLY_REFUNDED' ||
        item.status === 'REFUNDED'),
  );
  const paidCents = paid.reduce((total, item) => total + item.amountCents, 0);
  const refundedCents = paid.reduce((total, item) => total + item.refundedCents, 0);
  return {
    totalCents: (order.snapshot?.totalCents ?? 0) + additionalCents,
    paidCents,
    refundedCents,
    netCents: paidCents - refundedCents,
  };
}

/** O que o técnico pode ver: sem preços e, fora do atendimento, sem dados pessoais. */
export interface TechnicianOrderView {
  id: string;
  number: number;
  title: string;
  mode: ServiceMode;
  status: ServiceOrderStatus;
  startsAt: string;
  checklist: ServiceOrder['checklist'];
  extraNotices: ServiceOrder['extraNotices'];
  reports: ServiceOrder['reports'];
  scope: string;
  waitingAdditional: boolean;
  personal: {
    clientName: string;
    address: string | null;
    description: string;
    photos: string[];
    authorizedAt: string;
  } | null;
}

export function viewOrderAsTechnician(
  state: State,
  technicianId: string,
  orderId: string,
): TechnicianOrderView | null {
  const order = state.orders.find((item) => item.id === orderId);
  const schedule = order && currentSchedule(order);
  if (!order || schedule?.technicianId !== technicianId || !isActiveMember(state, technicianId)) {
    return null;
  }
  // Concluído, cancelado ou em análise: o técnico não precisa mais dos dados pessoais.
  const active =
    order.status === 'SCHEDULED' ||
    order.status === 'IN_PROGRESS' ||
    order.status === 'AWAITING_CONFIRMATION';
  const client = state.users.find((item) => item.id === order.clientId);
  return {
    id: order.id,
    number: order.number,
    title: order.title,
    mode: order.mode,
    status: order.status,
    startsAt: schedule.startsAt,
    checklist: order.checklist,
    extraNotices: order.extraNotices,
    reports: order.reports,
    scope: order.snapshot?.scope ?? '',
    waitingAdditional:
      pendingQuote(state, order.id) !== null || pendingPayment(state, order.id) !== null,
    personal: !active
      ? null
      : {
          clientName: client?.companyName ?? client?.name ?? '',
          address: order.address && formatAddress(order.address),
          description: order.description,
          photos: order.photos,
          authorizedAt: order.authorization.accessGrantedAt,
        },
  };
}

export const listTechnicianOrders = (state: State, technicianId: string) =>
  state.orders
    .map((order) => viewOrderAsTechnician(state, technicianId, order.id))
    .filter((view) => view !== null)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

// ---------------------------------------------------------------- contas e equipe

export function registerClient(
  state: State,
  input: {
    id: string;
    name: string;
    email: string;
    personType: PersonType;
    companyName?: string;
    createdAt: string;
  },
): State {
  const email = input.email.toLowerCase();
  ensure(!state.users.some((item) => item.email === email), 'Já existe uma conta com este e-mail.');
  return { ...state, users: [...state.users, { ...input, email, roles: ['CLIENT'] }] };
}

export function inviteTechnician(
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
  const user: User = {
    id: userId,
    roles: ['TECHNICIAN'],
    name: input.name,
    email,
    personType: 'INDIVIDUAL',
    createdAt: ctx.now,
  };
  const next: State = {
    ...state,
    users: [...state.users, user],
    team: [
      ...state.team,
      { userId, status: 'INVITED', inviteToken: ctx.newId(), createdAt: ctx.now },
    ],
  };
  return audit(next, ctx, {
    action: 'Convite criado',
    target: input.name,
    before: '—',
    after: memberLabels.INVITED.text,
  });
}

export function acceptInvite(state: State, token: string): State {
  const member = state.team.find((item) => item.inviteToken === token);
  ensure(member?.status === 'INVITED', 'Este convite não é mais válido.');
  return {
    ...state,
    team: state.team.map((item) =>
      item === member
        ? {
            ...item,
            status: move(teamMemberTransitions, item.status, 'ACTIVE'),
            inviteToken: null,
          }
        : item,
    ),
  };
}

export function setMemberStatus(
  state: State,
  ctx: Context,
  input: { userId: string; status: TeamMemberStatus; reason: string },
): State {
  const admin = actorWithRole(state, ctx, 'ADMIN');
  ensure(admin.id !== input.userId, 'Você não pode alterar o próprio acesso.');
  const member = state.team.find((item) => item.userId === input.userId);
  ensure(member, 'Pessoa não encontrada na equipe.');
  ensure(
    member.status !== 'INVITED' || input.status === 'REMOVED',
    'O acesso é ativado quando a pessoa aceita o convite.',
  );
  const status = move(teamMemberTransitions, member.status, input.status);
  const reason = input.reason.trim();
  ensure(status === 'ACTIVE' || reason, 'Informe o motivo.');
  const next: State = {
    ...state,
    team: state.team.map((item) =>
      item === member ? { ...item, status, inviteToken: null } : item,
    ),
  };
  return audit(next, ctx, {
    action: 'Acesso da equipe alterado',
    target: find(state.users, input.userId).name,
    before: memberLabels[member.status].text,
    after: memberLabels[status].text + (reason ? ` (${reason})` : ''),
  });
}

// ---------------------------------------------------------------- catálogo

function checkPrice(priceCents: number) {
  ensure(Number.isSafeInteger(priceCents) && priceCents > 0, 'Informe um valor maior que zero.');
}

export function addCatalogItem(
  state: State,
  ctx: Context,
  input: Pick<CatalogItem, 'name' | 'description' | 'priceCents' | 'modes' | 'checklist'>,
): State {
  checkPrice(input.priceCents);
  ensure(input.modes.length > 0, 'Escolha como o serviço pode ser feito.');
  ensure(
    !state.catalog.some((item) => item.name.toLowerCase() === input.name.toLowerCase()),
    'Já existe um serviço com este nome.',
  );
  const item: CatalogItem = { ...input, id: ctx.newId(), addons: [], active: true };
  return audit({ ...state, catalog: [...state.catalog, item] }, ctx, {
    action: 'Serviço criado',
    target: item.name,
    before: '—',
    after: formatCents(item.priceCents),
  });
}

export function addCatalogAddon(
  state: State,
  ctx: Context,
  input: { itemId: string; name: string; priceCents: number },
): State {
  checkPrice(input.priceCents);
  const item = find(state.catalog, input.itemId);
  const addon = { id: ctx.newId(), name: input.name, priceCents: input.priceCents };
  const catalog = replace(state.catalog, { ...item, addons: [...item.addons, addon] });
  return audit({ ...state, catalog }, ctx, {
    action: 'Adicional criado',
    target: item.name,
    before: '—',
    after: `${addon.name}, ${formatCents(addon.priceCents)}`,
  });
}

export function setCatalogPrice(
  state: State,
  ctx: Context,
  itemId: string,
  priceCents: number,
): State {
  checkPrice(priceCents);
  const item = find(state.catalog, itemId);
  return audit({ ...state, catalog: replace(state.catalog, { ...item, priceCents }) }, ctx, {
    action: 'Preço alterado',
    target: item.name,
    before: formatCents(item.priceCents),
    after: formatCents(priceCents),
  });
}

export function toggleCatalogItem(state: State, ctx: Context, itemId: string): State {
  const item = find(state.catalog, itemId);
  const text = (active: boolean) => (active ? 'Ativo' : 'Inativo');
  const catalog = replace(state.catalog, { ...item, active: !item.active });
  return audit({ ...state, catalog }, ctx, {
    action: 'Serviço alterado',
    target: item.name,
    before: text(item.active),
    after: text(!item.active),
  });
}

// ---------------------------------------------------------------- pedidos

function moveOrder(
  order: ServiceOrder,
  ctx: Context,
  to: ServiceOrderStatus,
  text: string,
): ServiceOrder {
  return {
    ...order,
    status: move(serviceOrderTransitions(order.kind), order.status, to),
    history: [...order.history, { at: ctx.now, text }],
  };
}

const addHistory = (order: ServiceOrder, ctx: Context, text: string): ServiceOrder => ({
  ...order,
  history: [...order.history, { at: ctx.now, text }],
});

function newPayment(
  ctx: Context,
  orderId: string,
  kind: Payment['kind'],
  amountCents: number,
): Payment {
  return {
    id: ctx.newId(),
    orderId,
    kind,
    amountCents,
    refundedCents: 0,
    method: null,
    gatewayReference: null,
    status: 'PENDING',
    createdAt: ctx.now,
  };
}

const freezeSnapshot = (
  items: readonly LineItem[],
  scope: string,
  acceptedAt: string,
): PriceSnapshot =>
  Object.freeze({
    items: Object.freeze(items.map(({ name, priceCents }) => Object.freeze({ name, priceCents }))),
    totalCents: sumCents(items),
    scope,
    acceptedAt,
  });

export interface OrderInput {
  id: string;
  /** null = "Outro problema / preciso de diagnóstico". */
  catalogItemId: string | null;
  addonIds: string[];
  title: string;
  description: string;
  mode: ServiceMode;
  address: Address | null;
  photos: string[];
  preferredTimes: string;
  accessAuthorized: boolean;
  backupNoticeAccepted: boolean;
}

/** O preço vem sempre do catálogo; a entrada só diz quais itens foram escolhidos. */
export function createOrder(state: State, ctx: Context, input: OrderInput): State {
  const client = actorWithRole(state, ctx, 'CLIENT');
  ensure(
    input.accessAuthorized && input.backupNoticeAccepted,
    'Autorize o acesso e confirme o aviso de backup para continuar.',
  );
  ensure(input.mode === 'REMOTE' || input.address, 'Informe o endereço do atendimento.');
  const item = input.catalogItemId === null ? null : find(state.catalog, input.catalogItemId);
  ensure(!item || item.active, 'Este serviço não está disponível no momento.');
  ensure(!item || item.modes.includes(input.mode), 'Este serviço não é feito dessa forma.');
  ensure(item || input.title.trim(), 'Dê um título para o problema.');

  const base: ServiceOrder = {
    id: input.id,
    number: Math.max(1000, ...state.orders.map((order) => order.number)) + 1,
    clientId: client.id,
    kind: item ? 'CATALOG' : 'DIAGNOSIS',
    title: item?.name ?? input.title.trim(),
    description: input.description.trim(),
    mode: input.mode,
    address: input.mode === 'ONSITE' ? input.address : null,
    photos: input.photos,
    preferredTimes: input.preferredTimes.trim(),
    authorization: { accessGrantedAt: ctx.now, backupNoticeAcceptedAt: ctx.now },
    status: 'REQUESTED',
    snapshot: null,
    schedules: [],
    checklist: (item?.checklist ?? []).map((text) => ({ text, done: false })),
    extraNotices: [],
    reports: [],
    cancellationRequest: null,
    history: [{ at: ctx.now, text: 'Pedido criado, com acesso e aviso de backup autorizados' }],
    createdAt: ctx.now,
  };
  if (!item) return { ...state, orders: [base, ...state.orders] };

  const addons = input.addonIds.map((id) => find(item.addons, id));
  const snapshot = freezeSnapshot([item, ...addons], item.description, ctx.now);
  const order = {
    ...moveOrder(base, ctx, 'AWAITING_PAYMENT', 'Preço do catálogo aceito'),
    snapshot,
  };
  return {
    ...state,
    orders: [order, ...state.orders],
    payments: [newPayment(ctx, order.id, 'INITIAL', snapshot.totalCents), ...state.payments],
  };
}

/** Encerra cobranças e orçamentos que ficaram em aberto num pedido cancelado. */
function closePending(state: State, orderId: string): State {
  return {
    ...state,
    quotes: state.quotes.map((item) =>
      item.orderId === orderId && item.status === 'SENT'
        ? { ...item, status: move(quoteTransitions, item.status, 'DECLINED') }
        : item,
    ),
    payments: state.payments.map((item) =>
      item.orderId === orderId && item.status === 'PENDING'
        ? { ...item, status: move(paymentTransitions, item.status, 'DECLINED') }
        : item,
    ),
  };
}

export const canClientCancel = (order: ServiceOrder) =>
  order.status === 'REQUESTED' ||
  order.status === 'QUOTE_SENT' ||
  order.status === 'AWAITING_PAYMENT';

export function cancelOrder(state: State, ctx: Context, orderId: string): State {
  const order = clientOrder(state, ctx, orderId);
  ensure(canClientCancel(order), 'Depois do pagamento, peça o cancelamento à Conectaê.');
  const cancelled = moveOrder(order, ctx, 'CANCELLED', 'Cancelado pelo cliente');
  return closePending(withOrder(state, cancelled), orderId);
}

/** Após o pagamento o cliente pede e o admin decide o reembolso. TODO: política não definida. */
export function requestCancellation(
  state: State,
  ctx: Context,
  orderId: string,
  reason: string,
): State {
  const order = clientOrder(state, ctx, orderId);
  ensure(
    order.status === 'PAID' || order.status === 'SCHEDULED',
    'O atendimento já começou. Se houver um problema, abra uma reclamação.',
  );
  ensure(!order.cancellationRequest, 'O cancelamento já foi pedido.');
  ensure(reason.trim(), 'Conte o motivo.');
  return withOrder(state, {
    ...addHistory(order, ctx, 'Cancelamento pedido pelo cliente'),
    cancellationRequest: { reason: reason.trim(), createdAt: ctx.now },
  });
}

export function cancelOrderAsAdmin(
  state: State,
  ctx: Context,
  input: { orderId: string; refundCents: number; reason: string },
): State {
  actorWithRole(state, ctx, 'ADMIN');
  const order = find(state.orders, input.orderId);
  const { netCents } = orderAmounts(state, order);
  const { refundCents } = input;
  ensure(
    Number.isSafeInteger(refundCents) && refundCents >= 0 && refundCents <= netCents,
    `O reembolso deve ficar entre zero e ${formatCents(netCents)}.`,
  );
  const reason = input.reason.trim();
  ensure(reason, 'Informe o motivo.');
  const refundText = refundCents > 0 ? `, com reembolso de ${formatCents(refundCents)}` : '';
  const cancelled = moveOrder(order, ctx, 'CANCELLED', `Cancelado pela Conectaê${refundText}`);
  const next = refund(closePending(withOrder(state, cancelled), order.id), order.id, refundCents);
  return audit(next, ctx, {
    action: 'Pedido cancelado',
    target: orderTitle(order),
    before: orderLabels[order.status].text,
    after: `${orderLabels.CANCELLED.text}${refundText} (${reason})`,
  });
}

// ---------------------------------------------------------------- orçamentos

export function sendQuote(
  state: State,
  ctx: Context,
  input: { orderId: string; items: LineItem[]; scope: string },
): State {
  actorWithRole(state, ctx, 'ADMIN');
  const order = find(state.orders, input.orderId);
  ensure(input.items.length > 0, 'Inclua pelo menos um item.');
  input.items.forEach((item) => {
    ensure(item.name.trim(), 'Dê um nome para cada item.');
    checkPrice(item.priceCents);
  });
  ensure(input.scope.trim(), 'Descreva o que está incluído.');
  ensure(!pendingQuote(state, order.id), 'Já existe um orçamento aguardando resposta.');
  ensure(!pendingPayment(state, order.id), 'Já existe uma cobrança aguardando pagamento.');

  const additional = order.status === 'IN_PROGRESS';
  ensure(
    additional || (order.kind === 'DIAGNOSIS' && order.status === 'REQUESTED'),
    'Este pedido não aceita orçamento na situação atual.',
  );
  const quote: Quote = {
    id: ctx.newId(),
    orderId: order.id,
    kind: additional ? 'ADDITIONAL' : 'INITIAL',
    items: input.items.map(({ name, priceCents }) => ({ name: name.trim(), priceCents })),
    totalCents: sumCents(input.items),
    scope: input.scope.trim(),
    status: move(quoteTransitions, 'DRAFT', 'SENT'),
    createdAt: ctx.now,
  };
  const value = formatCents(quote.totalCents);
  const updated: ServiceOrder = additional
    ? {
        ...addHistory(order, ctx, `Orçamento complementar de ${value} enviado`),
        extraNotices: order.extraNotices.map((item) =>
          item.status === 'OPEN' ? { ...item, status: 'QUOTED' } : item,
        ),
      }
    : moveOrder(order, ctx, 'QUOTE_SENT', `Orçamento de ${value} enviado`);
  return audit({ ...withOrder(state, updated), quotes: [quote, ...state.quotes] }, ctx, {
    action: additional ? 'Orçamento complementar enviado' : 'Orçamento enviado',
    target: orderTitle(order),
    before: '—',
    after: value,
  });
}

export function answerQuote(state: State, ctx: Context, quoteId: string, approve: boolean): State {
  const quote = find(state.quotes, quoteId);
  const order = clientOrder(state, ctx, quote.orderId);
  const status = move(quoteTransitions, quote.status, approve ? 'APPROVED' : 'DECLINED');
  const next = { ...state, quotes: replace(state.quotes, { ...quote, status }) };
  const answer = approve ? 'aprovado' : 'recusado';

  if (quote.kind === 'ADDITIONAL') {
    ensure(order.status === 'IN_PROGRESS', 'O atendimento não está em andamento.');
    const text = `Orçamento complementar de ${formatCents(quote.totalCents)} ${answer}`;
    const updated = withOrder(next, addHistory(order, ctx, text));
    if (!approve) return updated;
    const payment = newPayment(ctx, order.id, 'ADDITIONAL', quote.totalCents);
    return { ...updated, payments: [payment, ...updated.payments] };
  }
  if (!approve) {
    return withOrder(next, moveOrder(order, ctx, 'QUOTE_DECLINED', 'Orçamento recusado'));
  }
  const updated = withOrder(next, {
    ...moveOrder(order, ctx, 'AWAITING_PAYMENT', 'Orçamento aprovado'),
    snapshot: freezeSnapshot(quote.items, quote.scope, ctx.now),
  });
  const payment = newPayment(ctx, order.id, 'INITIAL', quote.totalCents);
  return { ...updated, payments: [payment, ...updated.payments] };
}

// ---------------------------------------------------------------- pagamentos

export function payOrder(
  state: State,
  ctx: Context,
  input: { paymentId: string; method: PaymentMethod; outcome: 'APPROVED' | 'DECLINED' },
): State {
  const payment = find(state.payments, input.paymentId);
  const order = clientOrder(state, ctx, payment.orderId);
  const expected = payment.kind === 'INITIAL' ? 'AWAITING_PAYMENT' : 'IN_PROGRESS';
  ensure(order.status === expected, 'Esta cobrança não pode ser paga na situação atual.');
  const status = move(paymentTransitions, payment.status, input.outcome);
  // TODO(pagamentos): a referência vem do provedor; aqui é um id falso da demonstração.
  const payments = replace(state.payments, {
    ...payment,
    status,
    method: input.method,
    gatewayReference: `demo_${ctx.newId()}`,
  });
  if (input.outcome === 'DECLINED') {
    // A tentativa fica no histórico; o cliente tenta de novo em outra cobrança.
    const retry = newPayment(ctx, order.id, payment.kind, payment.amountCents);
    return { ...state, payments: [retry, ...payments] };
  }
  const paid =
    payment.kind === 'INITIAL'
      ? moveOrder(order, ctx, 'PAID', 'Pagamento aprovado')
      : addHistory(order, ctx, 'Pagamento do complemento aprovado');
  return withOrder({ ...state, payments }, paid);
}

function refund(state: State, orderId: string, amountCents: number): State {
  let remaining = amountCents;
  const payments = state.payments.map((item) => {
    if (item.orderId !== orderId || remaining === 0) return item;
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

// ---------------------------------------------------------------- agenda

/** Agenda, reagenda ou troca o técnico. O registro anterior fica no histórico. */
export function scheduleOrder(
  state: State,
  ctx: Context,
  input: { orderId: string; technicianId: string; startsAt: string },
): State {
  actorWithRole(state, ctx, 'ADMIN');
  const order = find(state.orders, input.orderId);
  const technician = find(state.users, input.technicianId);
  ensure(
    technician.roles.includes('TECHNICIAN') && isActiveMember(state, technician.id),
    'Escolha um técnico ativo da equipe.',
  );
  ensure(!Number.isNaN(Date.parse(input.startsAt)), 'Informe data e horário.');
  ensure(
    order.status === 'IN_PROGRESS' || input.startsAt > ctx.now,
    'Escolha um horário no futuro.',
  );
  const previous = currentSchedule(order);
  const text = `${previous ? 'Reagendado' : 'Agendado'} para ${formatVisit(input.startsAt)}, com ${technician.name}`;
  ensure(
    order.status === 'PAID' || order.status === 'SCHEDULED' || order.status === 'IN_PROGRESS',
    'Só é possível agendar pedidos pagos.',
  );
  const updated =
    order.status === 'PAID'
      ? moveOrder(order, ctx, 'SCHEDULED', text)
      : addHistory(order, ctx, text);
  const schedule = {
    id: ctx.newId(),
    technicianId: technician.id,
    startsAt: input.startsAt,
    createdAt: ctx.now,
  };
  const next = withOrder(state, { ...updated, schedules: [...order.schedules, schedule] });
  const describe = (technicianId: string, startsAt: string) =>
    `${find(state.users, technicianId).name}, ${formatVisit(startsAt)}`;
  return audit(next, ctx, {
    action: previous ? 'Agendamento alterado' : 'Técnico atribuído',
    target: orderTitle(order),
    before: previous ? describe(previous.technicianId, previous.startsAt) : '—',
    after: describe(technician.id, input.startsAt),
  });
}

// ---------------------------------------------------------------- atendimento

export function startService(state: State, ctx: Context, orderId: string): State {
  const order = technicianOrder(state, ctx, orderId);
  return withOrder(state, moveOrder(order, ctx, 'IN_PROGRESS', 'Atendimento iniciado'));
}

export function toggleChecklist(state: State, ctx: Context, orderId: string, index: number): State {
  const order = technicianOrder(state, ctx, orderId);
  ensure(order.status === 'IN_PROGRESS', 'O atendimento não está em andamento.');
  ensure(order.checklist[index], 'Item não encontrado.');
  return withOrder(state, {
    ...order,
    checklist: order.checklist.map((item, i) =>
      i === index ? { ...item, done: !item.done } : item,
    ),
  });
}

/** O técnico só avisa: quem define preço é o admin e quem aprova é o cliente. */
export function reportExtra(state: State, ctx: Context, orderId: string, text: string): State {
  const order = technicianOrder(state, ctx, orderId);
  ensure(order.status === 'IN_PROGRESS', 'O atendimento não está em andamento.');
  ensure(text.trim(), 'Descreva o que foi encontrado.');
  ensure(
    !order.extraNotices.some((item) => item.status === 'OPEN'),
    'Já há um aviso aguardando a administração.',
  );
  return withOrder(state, {
    ...order,
    extraNotices: [
      ...order.extraNotices,
      { id: ctx.newId(), text: text.trim(), status: 'OPEN', createdAt: ctx.now },
    ],
  });
}

export function dismissExtra(state: State, ctx: Context, orderId: string, noticeId: string): State {
  const order = find(state.orders, orderId);
  const notice = find(order.extraNotices, noticeId);
  ensure(notice.status === 'OPEN', 'Este aviso já foi tratado.');
  const extraNotices = replace<ExtraNotice>(order.extraNotices, {
    ...notice,
    status: 'DISMISSED',
  });
  return audit(withOrder(state, { ...order, extraNotices }), ctx, {
    action: 'Aviso do técnico dispensado',
    target: orderTitle(order),
    before: notice.text,
    after: 'Sem orçamento complementar',
  });
}

export function finishService(
  state: State,
  ctx: Context,
  orderId: string,
  input: { summary: string; recommendations: string; photos: string[] },
): State {
  const order = technicianOrder(state, ctx, orderId);
  ensure(input.summary.trim(), 'Descreva o que foi feito.');
  ensure(
    !order.extraNotices.some((item) => item.status === 'OPEN'),
    'Há um aviso aguardando a administração.',
  );
  ensure(!pendingQuote(state, order.id), 'Há um orçamento complementar aguardando o cliente.');
  ensure(!pendingPayment(state, order.id), 'Há um complemento aguardando pagamento.');
  const report = {
    technicianId: ctx.actorId ?? '',
    summary: input.summary.trim(),
    recommendations: input.recommendations.trim(),
    photos: input.photos,
    createdAt: ctx.now,
  };
  const text = 'Atendimento encerrado, aguardando confirmação do cliente';
  return withOrder(state, {
    ...moveOrder(order, ctx, 'AWAITING_CONFIRMATION', text),
    reports: [...order.reports, report],
  });
}

// ---------------------------------------------------------------- pós-serviço

export function confirmCompletion(state: State, ctx: Context, orderId: string): State {
  const order = clientOrder(state, ctx, orderId);
  ensure(order.status === 'AWAITING_CONFIRMATION', 'O atendimento ainda não foi encerrado.');
  return withOrder(state, moveOrder(order, ctx, 'COMPLETED', 'Conclusão confirmada pelo cliente'));
}

export function addReview(
  state: State,
  ctx: Context,
  input: { orderId: string; rating: number; comment: string },
): State {
  const order = clientOrder(state, ctx, input.orderId);
  ensure(order.status === 'COMPLETED', 'A avaliação só abre depois da conclusão.');
  ensure(!state.reviews.some((item) => item.orderId === order.id), 'Este pedido já foi avaliado.');
  ensure(
    Number.isInteger(input.rating) && input.rating >= 1 && input.rating <= 5,
    'Escolha uma nota de 1 a 5.',
  );
  const review = {
    id: ctx.newId(),
    orderId: order.id,
    rating: input.rating,
    comment: input.comment.trim(),
    createdAt: ctx.now,
  };
  return { ...state, reviews: [review, ...state.reviews] };
}

export const canComplain = (order: ServiceOrder) =>
  order.status === 'IN_PROGRESS' ||
  order.status === 'AWAITING_CONFIRMATION' ||
  order.status === 'COMPLETED';

export function openComplaint(
  state: State,
  ctx: Context,
  input: { orderId: string; reason: string; description: string },
): State {
  const order = clientOrder(state, ctx, input.orderId);
  ensure(canComplain(order), 'A reclamação só abre depois que o atendimento começa.');
  ensure(input.reason.trim() && input.description.trim(), 'Conte o que aconteceu.');
  const complaint: Complaint = {
    id: ctx.newId(),
    orderId: order.id,
    reason: input.reason,
    description: input.description.trim(),
    status: 'OPEN',
    previousStatus: order.status,
    resolution: null,
    createdAt: ctx.now,
  };
  const next = withOrder(state, moveOrder(order, ctx, 'DISPUTED', 'Reclamação aberta'));
  return { ...next, complaints: [complaint, ...state.complaints] };
}

export function startComplaintReview(state: State, ctx: Context, complaintId: string): State {
  const complaint = find(state.complaints, complaintId);
  const status = move(complaintTransitions, complaint.status, 'UNDER_REVIEW');
  const complaints = replace(state.complaints, { ...complaint, status });
  return audit({ ...state, complaints }, ctx, {
    action: 'Análise de reclamação iniciada',
    target: orderTitle(find(state.orders, complaint.orderId)),
    before: complaintLabels[complaint.status].text,
    after: complaintLabels[status].text,
  });
}

export type ComplaintOutcome = 'REDO' | 'CLOSE' | 'PARTIAL_REFUND' | 'FULL_REFUND' | 'REJECT';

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
  actorWithRole(state, ctx, 'ADMIN');
  const complaint = find(state.complaints, input.complaintId);
  const order = find(state.orders, complaint.orderId);
  const resolution = input.resolution.trim();
  ensure(resolution, 'Explique a decisão.');
  const status = move(
    complaintTransitions,
    complaint.status,
    input.outcome === 'REJECT' ? 'REJECTED' : 'RESOLVED',
  );
  const { netCents } = orderAmounts(state, order);
  let refundCents = 0;
  let orderStatus: ServiceOrderStatus = 'COMPLETED';
  if (input.outcome === 'REDO') orderStatus = 'IN_PROGRESS';
  if (input.outcome === 'REJECT' && complaint.previousStatus === 'IN_PROGRESS') {
    orderStatus = 'IN_PROGRESS';
  }
  if (input.outcome === 'FULL_REFUND') {
    refundCents = netCents;
    orderStatus = 'CANCELLED';
  }
  if (input.outcome === 'PARTIAL_REFUND') {
    refundCents = input.refundCents ?? 0;
    ensure(
      Number.isSafeInteger(refundCents) && refundCents > 0 && refundCents < netCents,
      `O reembolso parcial deve ser maior que zero e menor que ${formatCents(netCents)}.`,
    );
  }
  const refundText = refundCents > 0 ? `, reembolso de ${formatCents(refundCents)}` : '';
  const updated = moveOrder(order, ctx, orderStatus, `Reclamação encerrada${refundText}`);
  let next = refund(withOrder(state, updated), order.id, refundCents);
  if (orderStatus !== 'IN_PROGRESS') next = closePending(next, order.id);
  const complaints = replace(next.complaints, { ...complaint, status, resolution });
  return audit({ ...next, complaints }, ctx, {
    action: 'Reclamação encerrada',
    target: orderTitle(order),
    before: complaintLabels[complaint.status].text,
    after: `${complaintLabels[status].text}${refundText}`,
  });
}
