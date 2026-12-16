import { describe, expect, it } from 'vitest';
import * as domain from './domain';
import { seed } from './seed';
import type { DemoState } from './types';

let counter = 0;
const as = (actorId: string): domain.Context => ({
  actorId,
  now: '2026-12-16T12:00:00Z',
  newId: () => `id-${++counter}`,
});
const ana = as('cli-ana');
const aurora = as('cli-aurora');
const rafael = as('pro-rafael');
const joana = as('pro-joana');
const diego = as('pro-diego');
const admin = as('adm-1');
const terms = { priceCents: 10_000, leadTimeDays: 2, scope: 'Visita e ajuste' };
/** Segunda categoria, para provar que a regra vale quando outras áreas forem abertas. */
const otherCategory: DemoState = {
  ...seed,
  categories: [
    ...seed.categories,
    { id: 'cat-outra', name: 'Outra', description: '', active: true, commissionBps: null },
  ],
  requests: seed.requests.map((r) => (r.id === 'sol-wifi' ? { ...r, categoryId: 'cat-outra' } : r)),
};
const accept = {
  proposalId: 'prop-joana',
  contractId: 'novo',
  accessAuthorized: true,
  backupWarningAccepted: true,
};

const contractOf = (state: DemoState, id: string) => state.contracts.find((c) => c.id === id)!;
const contracted = () => domain.acceptProposal(seed, ana, accept);
const pay = (state: DemoState, outcome: 'APPROVED' | 'DECLINED') => {
  const payment = state.payments.find((p) => p.contractId === 'novo' && p.status === 'PENDING')!;
  return domain.payContract(state, ana, payment.id, outcome);
};
const suspend = (userId: string) =>
  domain.setProfessionalStatus(seed, admin, { userId, status: 'SUSPENDED', reason: 'Teste' });

describe('propostas', () => {
  it('só profissional aprovado e da categoria envia proposta', () => {
    const input = { ...terms, id: 'p', requestId: 'sol-wifi' };
    expect(() => domain.sendProposal(seed, as('pro-camila'), input)).toThrow('aprovados');
    expect(() => domain.sendProposal(otherCategory, rafael, input)).toThrow('categoria');
    expect(() => domain.sendProposal(suspend('pro-diego'), diego, input)).toThrow('aprovados');
    const sent = domain.sendProposal(seed, diego, input);
    expect(sent.requests.find((r) => r.id === 'sol-wifi')?.status).toBe('NEGOTIATING');
    expect(() => domain.sendProposal(sent, diego, { ...input, id: 'p2' })).toThrow('já enviou');
  });

  it('contraproposta cria versão nova e preserva as anteriores', () => {
    const before = seed.proposals.find((p) => p.id === 'prop-joana')!;
    const next = domain.counterProposal(seed, ana, before.id, terms);
    const after = next.proposals.find((p) => p.id === before.id)!;
    expect(after.versions.slice(0, 3)).toEqual(before.versions);
    expect(after.versions[3]).toMatchObject({ number: 4, author: 'CLIENT', priceCents: 10_000 });
  });

  it('cliente só contrata a própria contraproposta após o profissional concordar', () => {
    const countered = domain.counterProposal(seed, ana, 'prop-joana', terms);
    expect(() => domain.acceptProposal(countered, ana, accept)).toThrow('Aguarde');
    const agreed = domain.agreeWithClientTerms(countered, joana, 'prop-joana');
    const contract = contractOf(domain.acceptProposal(agreed, ana, accept), 'novo');
    expect(contract.snapshot.priceCents).toBe(10_000);
  });

  it('quem não participa não negocia nem envia mensagem', () => {
    expect(() => domain.counterProposal(seed, aurora, 'prop-joana', terms)).toThrow();
    expect(() => domain.counterProposal(seed, rafael, 'prop-joana', terms)).toThrow();
    expect(() => domain.sendMessage(seed, rafael, 'prop-joana', 'oi')).toThrow();
  });
});

describe('contratação', () => {
  it('exige autorização de acesso e aviso de backup', () => {
    for (const missing of ['accessAuthorized', 'backupWarningAccepted']) {
      expect(() => domain.acceptProposal(seed, ana, { ...accept, [missing]: false })).toThrow(
        'backup',
      );
    }
  });

  it('copia a comissão vigente, que não muda quando o admin altera depois', () => {
    const changed = domain.setCommission(contracted(), admin, null, 2_000);
    const { snapshot } = contractOf(changed, 'novo');
    expect(snapshot).toMatchObject({
      priceCents: 33_000,
      commissionBps: 1_000,
      proposalVersion: 3,
    });
    expect(Object.isFrozen(snapshot)).toBe(true);
  });

  it('recusa as demais propostas da solicitação sem apagá-las', () => {
    const others = contracted().proposals.filter(
      (p) => p.requestId === 'sol-notebook' && p.id !== 'prop-joana',
    );
    expect(others.map((p) => p.status)).toEqual(['DECLINED', 'DECLINED']);
  });

  it('endereço completo só aparece para o profissional contratado após o pagamento', () => {
    const view = (state: DemoState, id: string) =>
      domain.viewRequestAsProfessional(state, id, 'sol-notebook');
    expect(JSON.stringify(view(seed, 'pro-joana'))).not.toContain('Acácias');
    expect(view(contracted(), 'pro-joana')?.fullAddress).toBeNull();
    const paid = pay(contracted(), 'APPROVED');
    expect(view(paid, 'pro-joana')?.fullAddress).toContain('Acácias');
    expect(JSON.stringify(view(paid, 'pro-rafael'))).not.toContain('Acácias');
    expect(view(seed, 'pro-camila')).toBeNull();
  });

  it('pagamento recusado mantém a contratação aguardando e permite nova tentativa', () => {
    const declined = pay(contracted(), 'DECLINED');
    expect(contractOf(declined, 'novo').status).toBe('AWAITING_PAYMENT');
    const paid = pay(declined, 'APPROVED');
    expect(contractOf(paid, 'novo').status).toBe('PAID');
    const approved = paid.payments.find((p) => p.contractId === 'novo' && p.status === 'APPROVED')!;
    expect(() => domain.payContract(paid, ana, approved.id, 'APPROVED')).toThrow();
  });

  it('não pula etapas do serviço', () => {
    expect(() => domain.startWork(contracted(), joana, 'novo')).toThrow();
    expect(() => domain.confirmCompletion(pay(contracted(), 'APPROVED'), ana, 'novo')).toThrow();
  });
});

describe('valor adicional', () => {
  const answer = { contractId: 'con-formatacao', changeId: 'extra-1' };

  it('só o cliente aprova, e o snapshot permanece igual', () => {
    expect(() => domain.answerExtra(seed, rafael, { ...answer, approve: true })).toThrow();
    const next = domain.answerExtra(seed, ana, { ...answer, approve: true });
    const contract = contractOf(next, 'con-formatacao');
    expect(contract.snapshot).toEqual(contractOf(seed, 'con-formatacao').snapshot);
    expect(domain.contractAmounts(next, contract)).toMatchObject({
      totalCents: 37_000,
      grossCents: 22_000,
    });
  });

  it('recusado não gera cobrança; pendente impede a entrega', () => {
    const next = domain.answerExtra(seed, ana, { ...answer, approve: false });
    expect(next.payments).toHaveLength(seed.payments.length);
    expect(() => domain.finishWork(seed, rafael, 'con-formatacao')).toThrow('adicional');
    const finished = domain.finishWork(next, rafael, 'con-formatacao');
    expect(contractOf(finished, 'con-formatacao').status).toBe('AWAITING_CONFIRMATION');
  });
});

describe('avaliações', () => {
  it('só após a conclusão e uma por lado', () => {
    const review = (contractId: string) => ({ contractId, rating: 5, comment: '' });
    expect(() => domain.addReview(seed, ana, review('con-formatacao'))).toThrow('conclusão');
    expect(() => domain.addReview(seed, ana, review('con-backup'))).toThrow('já avaliou');
    expect(() => domain.addReview(seed, rafael, review('con-backup'))).toThrow();
    const next = domain.addReview(seed, joana, review('con-backup'));
    expect(next.reviews[0]).toMatchObject({ authorId: 'pro-joana', targetId: 'cli-ana' });
  });
});

describe('administração', () => {
  it('toda ação gera auditoria com autor, antes e depois', () => {
    expect(suspend('pro-rafael').audit[0]).toMatchObject({
      authorId: 'adm-1',
      target: 'Rafael Lima',
      before: 'Aprovado',
      after: 'Suspenso (Teste)',
    });
    const results = [
      domain.setCommission(seed, admin, 'cat-ti', 500),
      domain.toggleCategory(seed, admin, 'cat-ti'),
      domain.addCategory(seed, admin, { name: 'Nova', description: '' }),
      domain.inviteProfessional(seed, admin, { name: 'X', email: 'x@exemplo.com' }),
      domain.startComplaintReview(seed, admin, 'rec-caixa'),
    ];
    for (const result of results) expect(result.audit).toHaveLength(seed.audit.length + 1);
  });

  it('cliente e profissional não executam ações administrativas', () => {
    const reviewing = domain.startComplaintReview(seed, admin, 'rec-caixa');
    for (const ctx of [ana, rafael]) {
      const attempts = [
        () => domain.setCommission(seed, ctx, null, 0),
        () => domain.toggleCategory(seed, ctx, 'cat-ti'),
        () => domain.addCategory(seed, ctx, { name: 'Nova', description: '' }),
        () => domain.inviteProfessional(seed, ctx, { name: 'X', email: 'x@exemplo.com' }),
        () => domain.startComplaintReview(seed, ctx, 'rec-caixa'),
        () => domain.setProfessionalStatus(seed, ctx, { userId: 'pro-camila', status: 'APPROVED' }),
        () =>
          domain.resolveComplaint(reviewing, ctx, {
            complaintId: 'rec-caixa',
            outcome: 'FULL_REFUND',
            resolution: 'x',
          }),
      ];
      for (const attempt of attempts) expect(attempt).toThrow('Seu acesso');
    }
  });

  it('não aprova quem ainda não enviou o cadastro', () => {
    expect(() =>
      domain.setProfessionalStatus(seed, admin, { userId: 'pro-igor', status: 'APPROVED' }),
    ).toThrow();
  });

  it('reembolso parcial e total respeitam o valor pago', () => {
    const reviewing = domain.startComplaintReview(seed, admin, 'rec-caixa');
    const resolve = (outcome: domain.ComplaintOutcome, refundCents?: number) =>
      domain.resolveComplaint(reviewing, admin, {
        complaintId: 'rec-caixa',
        resolution: 'Decisão',
        outcome,
        refundCents,
      });
    const partial = resolve('PARTIAL_REFUND', 10_001);
    expect(domain.contractAmounts(partial, contractOf(partial, 'con-caixa'))).toMatchObject({
      netCents: 30_999,
      commissionCents: 3_099,
      professionalCents: 27_900,
    });
    expect(() => resolve('PARTIAL_REFUND', 41_000)).toThrow();
    const full = resolve('FULL_REFUND');
    expect(contractOf(full, 'con-caixa').status).toBe('CANCELLED');
    expect(full.payments.find((p) => p.id === 'pag-caixa')?.status).toBe('REFUNDED');
    expect(full.audit[0]?.after).toContain('reembolso');
  });
});
