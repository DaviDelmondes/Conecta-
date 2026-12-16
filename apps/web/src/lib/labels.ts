import type {
  ComplaintStatus,
  ContractStatus,
  PaymentStatus,
  ProfessionalStatus,
  ProposalStatus,
  Role,
  ServiceRequestStatus,
} from '@conectae/shared';

export type Tone = 'neutral' | 'info' | 'attention' | 'success' | 'danger';
export interface Label {
  text: string;
  tone: Tone;
}

export const requestLabels: Record<ServiceRequestStatus, Label> = {
  DRAFT: { text: 'Rascunho', tone: 'neutral' },
  OPEN: { text: 'Aguardando propostas', tone: 'info' },
  NEGOTIATING: { text: 'Em negociação', tone: 'attention' },
  CONTRACTED: { text: 'Contratada', tone: 'success' },
  CANCELLED: { text: 'Cancelada', tone: 'neutral' },
  EXPIRED: { text: 'Expirada', tone: 'neutral' },
};

export const proposalLabels: Record<ProposalStatus, Label> = {
  SENT: { text: 'Enviada', tone: 'info' },
  COUNTERED: { text: 'Com contraproposta', tone: 'attention' },
  ACCEPTED: { text: 'Aceita', tone: 'success' },
  DECLINED: { text: 'Recusada', tone: 'neutral' },
  WITHDRAWN: { text: 'Retirada', tone: 'neutral' },
  EXPIRED: { text: 'Expirada', tone: 'neutral' },
};

export const contractLabels: Record<ContractStatus, Label> = {
  AWAITING_PAYMENT: { text: 'Aguardando pagamento', tone: 'attention' },
  PAID: { text: 'Paga, a iniciar', tone: 'info' },
  IN_PROGRESS: { text: 'Em andamento', tone: 'info' },
  AWAITING_CONFIRMATION: { text: 'Aguardando confirmação', tone: 'attention' },
  COMPLETED: { text: 'Concluída', tone: 'success' },
  CANCELLED: { text: 'Cancelada', tone: 'neutral' },
  DISPUTED: { text: 'Em disputa', tone: 'danger' },
};

export const paymentLabels: Record<PaymentStatus, Label> = {
  PENDING: { text: 'Pendente', tone: 'attention' },
  APPROVED: { text: 'Aprovado', tone: 'success' },
  DECLINED: { text: 'Recusado', tone: 'danger' },
  REFUNDED: { text: 'Reembolsado', tone: 'neutral' },
  PARTIALLY_REFUNDED: { text: 'Reembolso parcial', tone: 'neutral' },
  CHARGEBACK: { text: 'Contestado no cartão', tone: 'danger' },
};

export const professionalLabels: Record<ProfessionalStatus, Label> = {
  INVITED: { text: 'Convite enviado', tone: 'neutral' },
  PENDING_REVIEW: { text: 'Em análise', tone: 'attention' },
  APPROVED: { text: 'Aprovado', tone: 'success' },
  REJECTED: { text: 'Recusado', tone: 'danger' },
  SUSPENDED: { text: 'Suspenso', tone: 'danger' },
  REMOVED: { text: 'Removido', tone: 'neutral' },
};

export const complaintLabels: Record<ComplaintStatus, Label> = {
  OPEN: { text: 'Aberta', tone: 'danger' },
  UNDER_REVIEW: { text: 'Em análise', tone: 'attention' },
  RESOLVED: { text: 'Resolvida', tone: 'success' },
  REJECTED: { text: 'Não procedente', tone: 'neutral' },
};

export const roleLabels: Record<Role, string> = {
  CLIENT: 'Cliente',
  PROFESSIONAL: 'Profissional',
  ADMIN: 'Administração',
};

const timeZone = 'America/Sao_Paulo';
const dateTime = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  timeZone,
});
const dateOnly = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone });

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
export const formatDate = (iso: string) => dateOnly.format(new Date(iso));
export const formatDays = (days: number) => (days === 1 ? '1 dia' : `${days} dias`);
