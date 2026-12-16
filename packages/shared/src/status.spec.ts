import { describe, expect, it } from 'vitest';
import { canTransition, serviceOrderTransitions } from './status.js';

const catalog = serviceOrderTransitions('CATALOG');
const diagnosis = serviceOrderTransitions('DIAGNOSIS');

describe('estados do pedido', () => {
  it('catálogo não passa por orçamento; diagnóstico não pula o orçamento', () => {
    expect(canTransition(catalog, 'REQUESTED', 'AWAITING_PAYMENT')).toBe(true);
    expect(canTransition(catalog, 'REQUESTED', 'QUOTE_SENT')).toBe(false);
    expect(canTransition(diagnosis, 'REQUESTED', 'QUOTE_SENT')).toBe(true);
    expect(canTransition(diagnosis, 'REQUESTED', 'AWAITING_PAYMENT')).toBe(false);
  });

  it('não agenda sem pagamento nem cancela depois de iniciado', () => {
    expect(canTransition(catalog, 'AWAITING_PAYMENT', 'SCHEDULED')).toBe(false);
    expect(canTransition(catalog, 'IN_PROGRESS', 'CANCELLED')).toBe(false);
  });
});
