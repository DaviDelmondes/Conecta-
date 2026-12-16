import { describe, expect, it } from 'vitest';
import * as domain from './domain';
import type { DemoState } from './model';
import { seed } from './seed';

let counter = 0;
const as = (actorId: string): domain.Context => ({
  actorId,
  now: '2026-12-16T15:00:00.000Z',
  newId: () => `id-${++counter}`,
});
const ana = as('cli-ana');
const aurora = as('cli-aurora');
const rafael = as('eq-rafael');
const joana = as('eq-joana');
const bruna = as('eq-bruna');

const input: domain.OrderInput = {
  id: 'novo',
  catalogItemId: 'srv-rede',
  addonIds: ['add-ponto'],
  title: '',
  description: 'Sinal fraco',
  mode: 'ONSITE',
  address: { street: 'Rua Secreta, 9', district: 'Lapa', city: 'São Paulo' },
  photos: [],
  preferredTimes: 'Manhã',
  accessAuthorized: true,
  backupNoticeAccepted: true,
};
const LATER = '2026-12-20T13:00:00.000Z';
const report = { summary: 'Feito', recommendations: '', photos: [] };

const get = (state: DemoState, id: string) => state.orders.find((item) => item.id === id)!;
const pay = (
  state: DemoState,
  orderId = 'novo',
  outcome: 'APPROVED' | 'DECLINED' = 'APPROVED',
  ctx = ana,
) => {
  const payment = domain.pendingPayment(state, orderId)!;
  return domain.payOrder(state, ctx, { paymentId: payment.id, method: 'PIX', outcome });
};
const schedule = (state: DemoState, orderId = 'novo', technicianId = 'eq-joana') =>
  domain.scheduleOrder(state, bruna, { orderId, technicianId, startsAt: LATER });

const created = () => domain.createOrder(seed, ana, input);
const scheduled = () => schedule(pay(created()));
const started = () => domain.startService(scheduled(), joana, 'novo');
const finished = () => domain.finishService(started(), joana, 'novo', report);
const completed = () => domain.confirmCompletion(finished(), ana, 'novo');
const additional = () =>
  domain.sendQuote(started(), bruna, {
    orderId: 'novo',
    items: [{ name: 'Cabo', priceCents: 5_000 }],
    scope: 'Cabo novo',
  });

describe('preço', () => {
  it('vem do catálogo, com adicionais, e fica congelado no pedido', () => {
    const state = created();
    expect(get(state, 'novo').snapshot).toMatchObject({
      totalCents: 38_000,
      items: [{ priceCents: 29_000 }, { priceCents: 9_000 }],
    });
    const changed = domain.setCatalogPrice(state, bruna, 'srv-rede', 99_000);
    expect(get(changed, 'novo').snapshot).toEqual(get(state, 'novo').snapshot);
    expect(Object.isFrozen(get(changed, 'novo').snapshot?.items)).toBe(true);
  });

  it('diagnóstico só tem preço depois que o cliente aprova o orçamento', () => {
    const state = domain.createOrder(seed, ana, {
      ...input,
      catalogItemId: null,
      addonIds: [],
      title: 'Não liga',
    });
    expect(get(state, 'novo')).toMatchObject({ status: 'REQUESTED', snapshot: null });
    const quoted = domain.sendQuote(state, bruna, {
      orderId: 'novo',
      items: [{ name: 'Reparo', priceCents: 15_000 }],
      scope: 'Reparo',
    });
    expect(get(quoted, 'novo')).toMatchObject({ status: 'QUOTE_SENT', snapshot: null });
    const quoteId = domain.pendingQuote(quoted, 'novo')!.id;
    expect(() => domain.answerQuote(quoted, aurora, quoteId, true)).toThrow('outra pessoa');
    const approved = domain.answerQuote(quoted, ana, quoteId, true);
    expect(get(approved, 'novo')).toMatchObject({
      status: 'AWAITING_PAYMENT',
      snapshot: { totalCents: 15_000 },
    });
    const declined = domain.answerQuote(quoted, ana, quoteId, false);
    expect(get(declined, 'novo').status).toBe('QUOTE_DECLINED');
    expect(declined.quotes.some((item) => item.id === quoteId)).toBe(true);
  });

  it('pedido de catálogo não recebe orçamento inicial', () => {
    const quote = { items: [{ name: 'X', priceCents: 1 }], scope: 'X' };
    const state = pay(created());
    expect(() => domain.sendQuote(state, bruna, { orderId: 'novo', ...quote })).toThrow();
  });
});

describe('valor adicional', () => {
  it('técnico só avisa; não envia orçamento', () => {
    const items = [{ name: 'X', priceCents: 1 }];
    expect(() =>
      domain.sendQuote(started(), joana, { orderId: 'novo', items, scope: 'X' }),
    ).toThrow('Seu acesso');
    const noticed = domain.reportExtra(started(), joana, 'novo', 'Cabo rompido');
    expect(domain.orderAmounts(noticed, get(noticed, 'novo')).totalCents).toBe(38_000);
    expect(() => domain.finishService(noticed, joana, 'novo', report)).toThrow('administração');
  });

  it('só é cobrado com aprovação do cliente e não altera o preço congelado', () => {
    const state = additional();
    expect(domain.pendingPayment(state, 'novo')).toBeNull();
    expect(() => domain.finishService(state, joana, 'novo', report)).toThrow('cliente');
    const quoteId = domain.pendingQuote(state, 'novo')!.id;
    expect(() => domain.answerQuote(state, joana, quoteId, true)).toThrow();

    const approved = domain.answerQuote(state, ana, quoteId, true);
    expect(domain.pendingPayment(approved, 'novo')?.amountCents).toBe(5_000);
    expect(domain.orderAmounts(approved, get(approved, 'novo')).totalCents).toBe(43_000);
    expect(get(approved, 'novo').snapshot?.totalCents).toBe(38_000);
    expect(() => domain.finishService(approved, joana, 'novo', report)).toThrow('pagamento');
    expect(get(pay(approved), 'novo').status).toBe('IN_PROGRESS');

    const declined = domain.answerQuote(state, ana, quoteId, false);
    expect(domain.pendingPayment(declined, 'novo')).toBeNull();
    expect(get(declined, 'novo').status).toBe('IN_PROGRESS');
  });
});

describe('pagamento e agenda', () => {
  it('não agenda sem pagamento; recusa permite tentar de novo', () => {
    expect(() => schedule(created())).toThrow('pagos');
    const declined = pay(created(), 'novo', 'DECLINED');
    expect(get(declined, 'novo').status).toBe('AWAITING_PAYMENT');
    expect(get(pay(declined), 'novo').status).toBe('PAID');
  });

  it('só o admin atribui, e só técnico ativo da equipe', () => {
    const state = pay(created());
    const visit = { orderId: 'novo', startsAt: LATER };
    for (const ctx of [ana, joana]) {
      expect(() =>
        domain.scheduleOrder(state, ctx, { ...visit, technicianId: 'eq-joana' }),
      ).toThrow('Seu acesso');
    }
    for (const technicianId of ['eq-igor', 'cli-ana']) {
      expect(() => domain.scheduleOrder(state, bruna, { ...visit, technicianId })).toThrow('ativo');
    }
  });

  it('trocar o técnico preserva o agendamento anterior', () => {
    const order = get(schedule(scheduled(), 'novo', 'eq-rafael'), 'novo');
    expect(order.schedules.map((item) => item.technicianId)).toEqual(['eq-joana', 'eq-rafael']);
  });
});

describe('acesso do técnico', () => {
  const view = (state: DemoState, id: string) => domain.viewOrderAsTechnician(state, id, 'novo');

  it('vê o endereço só se o pedido estiver atribuído a ele', () => {
    expect(view(pay(created()), 'eq-joana')).toBeNull();
    expect(view(scheduled(), 'eq-joana')?.personal?.address).toContain('Secreta');
    expect(view(scheduled(), 'eq-rafael')).toBeNull();
    const reassigned = schedule(scheduled(), 'novo', 'eq-rafael');
    expect(view(reassigned, 'eq-joana')).toBeNull();
    expect(() => domain.startService(reassigned, joana, 'novo')).toThrow('atribuído');
  });

  it('perde os dados pessoais depois da conclusão', () => {
    const closed = view(completed(), 'eq-joana');
    expect(closed?.personal).toBeNull();
    expect(JSON.stringify(closed)).not.toMatch(/Secreta|Ana Ribeiro/);
    const disputed = domain.openComplaint(completed(), ana, {
      orderId: 'novo',
      reason: 'X',
      description: 'X',
    });
    expect(view(disputed, 'eq-joana')?.personal).toBeNull();
  });

  it('não recebe preços e perde o acesso se for suspenso', () => {
    expect(JSON.stringify(view(scheduled(), 'eq-joana'))).not.toMatch(/Cents/);
    const suspended = domain.setMemberStatus(scheduled(), bruna, {
      userId: 'eq-joana',
      status: 'SUSPENDED',
      reason: 'Teste',
    });
    expect(view(suspended, 'eq-joana')).toBeNull();
    expect(() => domain.startService(suspended, joana, 'novo')).toThrow('ativo');
  });
});

describe('pedido', () => {
  it('exige autorização de acesso, aviso de backup e endereço no presencial', () => {
    for (const change of [{ accessAuthorized: false }, { backupNoticeAccepted: false }]) {
      expect(() => domain.createOrder(seed, ana, { ...input, ...change })).toThrow('backup');
    }
    expect(() => domain.createOrder(seed, ana, { ...input, address: null })).toThrow('endereço');
  });

  it('não guarda endereço no atendimento remoto', () => {
    const state = domain.createOrder(seed, ana, {
      ...input,
      catalogItemId: 'srv-email',
      addonIds: [],
      mode: 'REMOTE',
    });
    expect(get(state, 'novo').address).toBeNull();
  });

  it('cliente cancela antes de pagar; depois, só pede e o admin decide', () => {
    const cancelled = domain.cancelOrder(created(), ana, 'novo');
    expect(domain.pendingPayment(cancelled, 'novo')).toBeNull();
    expect(() => domain.cancelOrder(scheduled(), ana, 'novo')).toThrow();
    const requested = domain.requestCancellation(scheduled(), ana, 'novo', 'Viagem');
    const done = domain.cancelOrderAsAdmin(requested, bruna, {
      orderId: 'novo',
      refundCents: 38_000,
      reason: 'Pedido do cliente',
    });
    expect(get(done, 'novo').status).toBe('CANCELLED');
    expect(domain.orderAmounts(done, get(done, 'novo')).netCents).toBe(0);
    const cancelStarted = { orderId: 'novo', refundCents: 0, reason: 'X' };
    expect(() => domain.cancelOrderAsAdmin(started(), bruna, cancelStarted)).toThrow();
  });
});

describe('avaliação e reclamação', () => {
  it('avaliação só após a conclusão e uma por pedido', () => {
    const review = { orderId: 'novo', rating: 5, comment: '' };
    expect(() => domain.addReview(finished(), ana, review)).toThrow('conclusão');
    expect(() => domain.addReview(completed(), aurora, review)).toThrow('outra pessoa');
    const reviewed = domain.addReview(completed(), ana, review);
    expect(() => domain.addReview(reviewed, ana, review)).toThrow('já foi avaliado');
  });

  it('cada decisão leva o pedido ao estado certo e respeita o valor pago', () => {
    const review = domain.startComplaintReview(seed, bruna, 'rec-1004');
    const resolve = (outcome: domain.ComplaintOutcome, refundCents?: number) =>
      domain.resolveComplaint(review, bruna, {
        complaintId: 'rec-1004',
        resolution: 'Decisão',
        outcome,
        refundCents,
      });
    const status = (state: DemoState) => get(state, 'ped-1004').status;
    expect(status(resolve('REDO'))).toBe('IN_PROGRESS');
    expect(status(resolve('CLOSE'))).toBe('COMPLETED');
    expect(status(resolve('REJECT'))).toBe('COMPLETED');
    const partial = resolve('PARTIAL_REFUND', 10_001);
    expect(status(partial)).toBe('COMPLETED');
    expect(domain.orderAmounts(partial, get(partial, 'ped-1004')).netCents).toBe(30_999);
    expect(() => resolve('PARTIAL_REFUND', 41_000)).toThrow();
    const full = resolve('FULL_REFUND');
    expect(status(full)).toBe('CANCELLED');
    expect(full.payments.find((item) => item.id === 'pag-1004')?.status).toBe('REFUNDED');
  });
});

describe('administração', () => {
  const item = {
    name: 'Novo',
    description: 'X',
    priceCents: 100,
    modes: ['REMOTE' as const],
    checklist: [],
  };
  const suspend = { userId: 'eq-rafael', status: 'SUSPENDED' as const, reason: 'Teste' };
  const actions: ((state: DemoState, ctx: domain.Context) => DemoState)[] = [
    (s, ctx) => domain.setCatalogPrice(s, ctx, 'srv-rede', 1),
    (s, ctx) => domain.toggleCatalogItem(s, ctx, 'srv-rede'),
    (s, ctx) => domain.addCatalogItem(s, ctx, item),
    (s, ctx) => domain.addCatalogAddon(s, ctx, { itemId: 'srv-rede', name: 'X', priceCents: 1 }),
    (s, ctx) => domain.inviteTechnician(s, ctx, { name: 'X', email: 'x@exemplo.com' }),
    (s, ctx) => domain.setMemberStatus(s, ctx, suspend),
    (s, ctx) => domain.startComplaintReview(s, ctx, 'rec-1004'),
    (s, ctx) =>
      domain.sendQuote(s, ctx, {
        orderId: 'ped-1011',
        items: [{ name: 'X', priceCents: 1 }],
        scope: 'X',
      }),
    (s, ctx) =>
      domain.scheduleOrder(s, ctx, {
        orderId: 'ped-1008',
        technicianId: 'eq-joana',
        startsAt: LATER,
      }),
    (s, ctx) =>
      domain.cancelOrderAsAdmin(s, ctx, { orderId: 'ped-1008', refundCents: 0, reason: 'X' }),
  ];

  it('toda ação gera auditoria com autor; cliente e técnico são barrados', () => {
    for (const action of actions) {
      const next = action(seed, bruna);
      expect(next.audit).toHaveLength(seed.audit.length + 1);
      expect(next.audit[0]?.authorId).toBe('eq-bruna');
      for (const ctx of [ana, rafael]) expect(() => action(seed, ctx)).toThrow('Seu acesso');
    }
  });

  it('convite ativa só o próprio acesso e vale uma vez', () => {
    const state = domain.acceptInvite(seed, 'convite-exemplo');
    expect(domain.isActiveMember(state, 'eq-igor')).toBe(true);
    expect(() => domain.acceptInvite(state, 'convite-exemplo')).toThrow('válido');
  });
});
