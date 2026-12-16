import type {
  ComplaintStatus,
  ContractStatus,
  PaymentStatus,
  PersonType,
  ProfessionalStatus,
  ProposalStatus,
  Role,
  ServiceRequestStatus,
} from '@conectae/shared';

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
  personType: PersonType;
  companyName?: string;
}

export interface Professional {
  userId: string;
  headline: string;
  bio: string;
  city: string;
  categoryIds: string[];
  status: ProfessionalStatus;
  documents: string[];
}

export interface Invite {
  id: string;
  token: string;
  name: string;
  email: string;
  userId: string;
  status: 'SENT' | 'ACCEPTED' | 'REVOKED';
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  active: boolean;
  /** null = usa a comissão global. */
  commissionBps: number | null;
}

export interface Address {
  street: string;
  district: string;
  city: string;
}

export interface ServiceRequest {
  id: string;
  clientId: string;
  title: string;
  description: string;
  categoryId: string;
  mode: 'REMOTE' | 'ONSITE';
  address: Address;
  attachments: string[];
  status: ServiceRequestStatus;
  createdAt: string;
}

export interface ProposalVersion {
  number: number;
  author: 'CLIENT' | 'PROFESSIONAL';
  priceCents: number;
  leadTimeDays: number;
  scope: string;
  createdAt: string;
}

export interface Proposal {
  id: string;
  requestId: string;
  professionalId: string;
  status: ProposalStatus;
  /** Somente inserção: cada contraproposta vira uma versão nova. */
  versions: readonly ProposalVersion[];
}

export interface Message {
  id: string;
  proposalId: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface PriceChange {
  id: string;
  extraCents: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

export interface ContractSnapshot {
  readonly scope: string;
  readonly priceCents: number;
  readonly leadTimeDays: number;
  readonly commissionBps: number;
  readonly proposalVersion: number;
  readonly acceptedAt: string;
}

export interface Contract {
  id: string;
  requestId: string;
  proposalId: string;
  clientId: string;
  professionalId: string;
  status: ContractStatus;
  snapshot: ContractSnapshot;
  accessAuthorization: { readonly grantedAt: string; readonly backupWarningAccepted: true };
  priceChanges: PriceChange[];
  events: { at: string; text: string }[];
}

export interface Payment {
  id: string;
  contractId: string;
  kind: 'INITIAL' | 'EXTRA';
  amountCents: number;
  refundedCents: number;
  status: PaymentStatus;
  createdAt: string;
}

export interface Review {
  id: string;
  contractId: string;
  authorId: string;
  targetId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Complaint {
  id: string;
  contractId: string;
  authorId: string;
  reason: string;
  description: string;
  status: ComplaintStatus;
  resolution?: string;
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
  globalCommissionBps: number;
  users: User[];
  professionals: Professional[];
  invites: Invite[];
  categories: Category[];
  requests: ServiceRequest[];
  proposals: Proposal[];
  messages: Message[];
  contracts: Contract[];
  payments: Payment[];
  reviews: Review[];
  complaints: Complaint[];
  audit: AuditEntry[];
}
