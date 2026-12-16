export type Role = 'CLIENT' | 'PROFESSIONAL' | 'ADMIN';
export type PersonType = 'INDIVIDUAL' | 'COMPANY';

/** Para cada estado, os estados seguintes permitidos. */
export type TransitionMap<S extends string> = Readonly<Record<S, readonly S[]>>;

export type ProfessionalStatus =
  'INVITED' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' | 'SUSPENDED' | 'REMOVED';

export const professionalTransitions: TransitionMap<ProfessionalStatus> = {
  INVITED: ['PENDING_REVIEW', 'REMOVED'],
  PENDING_REVIEW: ['APPROVED', 'REJECTED'],
  APPROVED: ['SUSPENDED', 'REMOVED'],
  REJECTED: [],
  SUSPENDED: ['APPROVED', 'REMOVED'],
  REMOVED: [],
};

export type ServiceRequestStatus =
  'DRAFT' | 'OPEN' | 'NEGOTIATING' | 'CONTRACTED' | 'CANCELLED' | 'EXPIRED';

export const serviceRequestTransitions: TransitionMap<ServiceRequestStatus> = {
  DRAFT: ['OPEN', 'CANCELLED'],
  OPEN: ['NEGOTIATING', 'CANCELLED', 'EXPIRED'],
  NEGOTIATING: ['CONTRACTED', 'CANCELLED', 'EXPIRED'],
  CONTRACTED: [],
  CANCELLED: [],
  EXPIRED: [],
};

export type ProposalStatus =
  'SENT' | 'COUNTERED' | 'ACCEPTED' | 'DECLINED' | 'WITHDRAWN' | 'EXPIRED';

export const proposalTransitions: TransitionMap<ProposalStatus> = {
  SENT: ['COUNTERED', 'ACCEPTED', 'DECLINED', 'WITHDRAWN', 'EXPIRED'],
  COUNTERED: ['COUNTERED', 'ACCEPTED', 'DECLINED', 'WITHDRAWN', 'EXPIRED'],
  ACCEPTED: [],
  DECLINED: [],
  WITHDRAWN: [],
  EXPIRED: [],
};

export type ContractStatus =
  | 'AWAITING_PAYMENT'
  | 'PAID'
  | 'IN_PROGRESS'
  | 'AWAITING_CONFIRMATION'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'DISPUTED';

export const contractTransitions: TransitionMap<ContractStatus> = {
  AWAITING_PAYMENT: ['PAID', 'CANCELLED'],
  PAID: ['IN_PROGRESS', 'CANCELLED', 'DISPUTED'],
  IN_PROGRESS: ['AWAITING_CONFIRMATION', 'CANCELLED', 'DISPUTED'],
  AWAITING_CONFIRMATION: ['COMPLETED', 'DISPUTED'],
  COMPLETED: [],
  CANCELLED: [],
  // TODO: saídas da disputa dependem da política de reembolso, ainda não definida.
  DISPUTED: ['IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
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
