export type Role = 'CLIENT' | 'TECHNICIAN' | 'ADMIN';
export type PersonType = 'INDIVIDUAL' | 'COMPANY';
export type ServiceMode = 'ONSITE' | 'REMOTE';
/** Serviço do catálogo (preço fixo) ou problema a diagnosticar (orçamento). */
export type ServiceOrderKind = 'CATALOG' | 'DIAGNOSIS';

/** Para cada estado, os estados seguintes permitidos. */
export type TransitionMap<S extends string> = Readonly<Record<S, readonly S[]>>;

/** Pessoas da equipe Conectaê, criadas só por convite do admin. */
export type TeamMemberStatus = 'INVITED' | 'ACTIVE' | 'SUSPENDED' | 'REMOVED';

export const teamMemberTransitions: TransitionMap<TeamMemberStatus> = {
  INVITED: ['ACTIVE', 'REMOVED'],
  ACTIVE: ['SUSPENDED', 'REMOVED'],
  SUSPENDED: ['ACTIVE', 'REMOVED'],
  REMOVED: [],
};

export type ServiceOrderStatus =
  | 'REQUESTED'
  | 'QUOTE_SENT'
  | 'QUOTE_DECLINED'
  | 'AWAITING_PAYMENT'
  | 'PAID'
  | 'SCHEDULED'
  | 'IN_PROGRESS'
  | 'AWAITING_CONFIRMATION'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'DISPUTED';

const transitionsByKind: Record<ServiceOrderKind, readonly ServiceOrderStatus[]> = {
  CATALOG: ['AWAITING_PAYMENT', 'CANCELLED'],
  DIAGNOSIS: ['QUOTE_SENT', 'CANCELLED'],
};

/** O primeiro passo depende do tipo: só diagnóstico passa por orçamento. */
export function serviceOrderTransitions(kind: ServiceOrderKind): TransitionMap<ServiceOrderStatus> {
  return {
    REQUESTED: transitionsByKind[kind],
    QUOTE_SENT: ['AWAITING_PAYMENT', 'QUOTE_DECLINED', 'CANCELLED'],
    QUOTE_DECLINED: [],
    AWAITING_PAYMENT: ['PAID', 'CANCELLED'],
    PAID: ['SCHEDULED', 'CANCELLED', 'DISPUTED'],
    SCHEDULED: ['IN_PROGRESS', 'CANCELLED', 'DISPUTED'],
    IN_PROGRESS: ['AWAITING_CONFIRMATION', 'DISPUTED'],
    AWAITING_CONFIRMATION: ['COMPLETED', 'DISPUTED'],
    COMPLETED: ['DISPUTED'],
    CANCELLED: [],
    DISPUTED: ['IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
  };
}

export type QuoteStatus = 'DRAFT' | 'SENT' | 'APPROVED' | 'DECLINED' | 'EXPIRED';

export const quoteTransitions: TransitionMap<QuoteStatus> = {
  DRAFT: ['SENT'],
  SENT: ['APPROVED', 'DECLINED', 'EXPIRED'],
  APPROVED: [],
  DECLINED: [],
  EXPIRED: [],
};

export type PaymentStatus =
  'PENDING' | 'APPROVED' | 'DECLINED' | 'REFUNDED' | 'PARTIALLY_REFUNDED' | 'CHARGEBACK';

export const paymentTransitions: TransitionMap<PaymentStatus> = {
  PENDING: ['APPROVED', 'DECLINED'],
  APPROVED: ['REFUNDED', 'PARTIALLY_REFUNDED', 'CHARGEBACK'],
  DECLINED: [],
  REFUNDED: [],
  PARTIALLY_REFUNDED: ['PARTIALLY_REFUNDED', 'REFUNDED', 'CHARGEBACK'],
  CHARGEBACK: [],
};

export type ComplaintStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'REJECTED';

export const complaintTransitions: TransitionMap<ComplaintStatus> = {
  OPEN: ['UNDER_REVIEW'],
  UNDER_REVIEW: ['RESOLVED', 'REJECTED'],
  RESOLVED: [],
  REJECTED: [],
};

export function canTransition<S extends string>(map: TransitionMap<S>, from: S, to: S): boolean {
  return map[from].includes(to);
}
