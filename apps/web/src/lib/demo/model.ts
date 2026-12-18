import type {
  ComplaintStatus,
  PaymentStatus,
  PersonType,
  QuoteStatus,
  Role,
  ServiceMode,
  ServiceOrderKind,
  ServiceOrderStatus,
  TeamMemberStatus,
} from '@conectae/shared';

export interface User {
  id: string;
  /** Uma pessoa da equipe pode ser ADMIN e TECHNICIAN ao mesmo tempo. */
  roles: Role[];
  name: string;
  email: string;
  personType: PersonType;
  companyName?: string;
  /** Opcional: só para combinar a visita. */
  phone?: string;
  createdAt: string;
}

export interface TeamMember {
  userId: string;
  status: TeamMemberStatus;
  /** Presente só enquanto o convite não foi aceito. */
  inviteToken: string | null;
  createdAt: string;
}

export interface LineItem {
  readonly name: string;
  readonly priceCents: number;
}

export interface CatalogItem {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  modes: ServiceMode[];
  addons: { id: string; name: string; priceCents: number }[];
  checklist: string[];
  active: boolean;
}

export interface Address {
  street: string;
  district: string;
  city: string;
}

/** Preço e escopo aceitos pelo cliente. Nunca muda; adicionais são orçamentos à parte. */
export interface PriceSnapshot {
  readonly items: readonly LineItem[];
  readonly totalCents: number;
  readonly scope: string;
  readonly acceptedAt: string;
}

export interface Schedule {
  readonly id: string;
  readonly technicianId: string;
  readonly startsAt: string;
  readonly createdAt: string;
}

export interface ServiceReport {
  readonly technicianId: string;
  readonly summary: string;
  readonly recommendations: string;
  readonly photos: readonly string[];
  readonly createdAt: string;
}

/** Aviso do técnico de que o serviço precisa de algo além do contratado. */
export interface ExtraNotice {
  id: string;
  text: string;
  status: 'OPEN' | 'QUOTED' | 'DISMISSED';
  createdAt: string;
}

export interface ServiceOrder {
  id: string;
  number: number;
  clientId: string;
  kind: ServiceOrderKind;
  title: string;
  description: string;
  mode: ServiceMode;
  /** null no atendimento remoto: o endereço não é necessário. */
  address: Address | null;
  photos: string[];
  preferredTimes: string;
  authorization: { readonly accessGrantedAt: string; readonly backupNoticeAcceptedAt: string };
  status: ServiceOrderStatus;
  snapshot: PriceSnapshot | null;
  /** Somente inserção: o último agendamento é o que vale. */
  schedules: readonly Schedule[];
  checklist: { text: string; done: boolean }[];
  extraNotices: ExtraNotice[];
  reports: readonly ServiceReport[];
  cancellationRequest: { reason: string; createdAt: string } | null;
  history: readonly { at: string; text: string }[];
  createdAt: string;
}

export interface Quote {
  id: string;
  orderId: string;
  kind: 'INITIAL' | 'ADDITIONAL';
  items: readonly LineItem[];
  totalCents: number;
  scope: string;
  status: QuoteStatus;
  createdAt: string;
}

export type PaymentMethod = 'PIX' | 'CARD';

export interface Payment {
  id: string;
  orderId: string;
  kind: 'INITIAL' | 'ADDITIONAL';
  amountCents: number;
  refundedCents: number;
  method: PaymentMethod | null;
  /**
   * Id da cobrança no provedor de pagamento (ainda não escolhido). Nunca guardar número de
   * cartão nem dados bancários: o provedor cuida disso.
   */
  gatewayReference: string | null;
  status: PaymentStatus;
  createdAt: string;
}

export interface Review {
  id: string;
  orderId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Complaint {
  id: string;
  orderId: string;
  reason: string;
  description: string;
  status: ComplaintStatus;
  /** Situação do pedido quando a reclamação foi aberta. */
  previousStatus: ServiceOrderStatus;
  resolution: string | null;
  createdAt: string;
}

export interface AuditEntry {
  id: string;
  authorId: string;
  action: string;
  target: string;
  before: string;
  after: string;
  createdAt: string;
}

export interface DemoState {
  users: User[];
  team: TeamMember[];
  catalog: CatalogItem[];
  orders: ServiceOrder[];
  quotes: Quote[];
  payments: Payment[];
  reviews: Review[];
  complaints: Complaint[];
  audit: AuditEntry[];
}
