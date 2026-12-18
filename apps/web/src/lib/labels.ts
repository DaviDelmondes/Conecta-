import type {
  ComplaintStatus,
  PaymentStatus,
  QuoteStatus,
  Role,
  ServiceMode,
  ServiceOrderStatus,
  TeamMemberStatus,
} from '@conectae/shared';
import type { PaymentMethod } from '@/lib/demo/model';

export type Tone = 'neutral' | 'info' | 'attention' | 'success' | 'danger';
export interface Label {
  text: string;
  tone: Tone;
}

export const orderLabels: Record<ServiceOrderStatus, Label> = {
  // Pedido de catálogo sai daqui na hora; só diagnóstico fica aguardando orçamento.
  REQUESTED: { text: 'Aguardando orçamento', tone: 'info' },
  QUOTE_SENT: { text: 'Orçamento enviado', tone: 'attention' },
  QUOTE_DECLINED: { text: 'Orçamento recusado', tone: 'neutral' },
  AWAITING_PAYMENT: { text: 'Aguardando pagamento', tone: 'attention' },
  PAID: { text: 'Pago, a agendar', tone: 'info' },
  SCHEDULED: { text: 'Agendado', tone: 'info' },
  IN_PROGRESS: { text: 'Em atendimento', tone: 'info' },
  AWAITING_CONFIRMATION: { text: 'Aguardando confirmação', tone: 'attention' },
  COMPLETED: { text: 'Concluído', tone: 'success' },
  CANCELLED: { text: 'Cancelado', tone: 'neutral' },
  DISPUTED: { text: 'Em análise', tone: 'danger' },
};

export const paymentMethodLabels: Record<PaymentMethod, string> = { PIX: 'Pix', CARD: 'Cartão' };

export const quoteLabels: Record<QuoteStatus, Label> = {
  DRAFT: { text: 'Rascunho', tone: 'neutral' },
  SENT: { text: 'Aguardando resposta', tone: 'attention' },
  APPROVED: { text: 'Aprovado', tone: 'success' },
  DECLINED: { text: 'Recusado', tone: 'neutral' },
  EXPIRED: { text: 'Expirado', tone: 'neutral' },
};

export const paymentLabels: Record<PaymentStatus, Label> = {
  PENDING: { text: 'Pendente', tone: 'attention' },
  APPROVED: { text: 'Pago', tone: 'success' },
  DECLINED: { text: 'Não aprovado', tone: 'neutral' },
  REFUNDED: { text: 'Reembolsado', tone: 'neutral' },
  PARTIALLY_REFUNDED: { text: 'Reembolso parcial', tone: 'neutral' },
  CHARGEBACK: { text: 'Contestado no cartão', tone: 'danger' },
};

export const complaintLabels: Record<ComplaintStatus, Label> = {
  OPEN: { text: 'Aberta', tone: 'danger' },
  UNDER_REVIEW: { text: 'Em análise', tone: 'attention' },
  RESOLVED: { text: 'Resolvida', tone: 'success' },
  REJECTED: { text: 'Não procedente', tone: 'neutral' },
};

export const memberLabels: Record<TeamMemberStatus, Label> = {
  INVITED: { text: 'Convite enviado', tone: 'attention' },
  ACTIVE: { text: 'Ativo', tone: 'success' },
  SUSPENDED: { text: 'Suspenso', tone: 'danger' },
  REMOVED: { text: 'Removido', tone: 'neutral' },
};

export const roleLabels: Record<Role, string> = {
  CLIENT: 'Cliente',
  TECHNICIAN: 'Técnico',
  ADMIN: 'Administração',
};

export const modeLabels: Record<ServiceMode, string> = {
  ONSITE: 'No endereço',
  REMOTE: 'Remoto',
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
const visit = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
  timeZone,
});

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone });

/** "12/12/2026 às 10:24", no horário de São Paulo. */
export const formatDateAt = (iso: string) =>
  `${dateOnly.format(new Date(iso))} às ${time.format(new Date(iso))}`;
export const formatDate = (iso: string) => dateOnly.format(new Date(iso));
export const formatVisit = (iso: string) => visit.format(new Date(iso));
