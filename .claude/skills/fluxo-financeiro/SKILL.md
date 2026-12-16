---
name: fluxo-financeiro
description: Use ao trabalhar no módulo payments da Conectaê — integração com provedor, split, webhooks, estornos, reembolsos, chargebacks, repasses e conciliação.
---

# Fluxo financeiro

## Princípios
- Dinheiro em **centavos (Int)**. Cálculo de comissão com arredondamento definido e testado (ex.: comissão arredondada para baixo, profissional recebe o resto — a soma sempre fecha com o total).
- A Conectaê **não guarda saldo**. Todo dinheiro passa pelo provedor via split.
- O provedor ainda não foi escolhido: todo acesso passa pela interface `PaymentProvider` em `modules/payments/providers/`. Implemente um `FakePaymentProvider` para dev e testes.

## Interface mínima
```ts
interface PaymentProvider {
  createCharge(input: { contractId: string; amountCents: number; split: SplitRule[]; idempotencyKey: string }): Promise<ChargeResult>;
  refund(input: { chargeId: string; amountCents?: number; idempotencyKey: string }): Promise<RefundResult>;
  releasePayout?(input: { chargeId: string }): Promise<void>; // se o provedor suportar custódia
  parseWebhook(rawBody: Buffer, headers: Record<string, string>): WebhookEvent; // valida assinatura
}
```

## Webhooks
1. Validar assinatura antes de qualquer coisa; rejeitar se inválida.
2. Gravar o evento bruto em `payment_events` com `providerEventId` **único** — se já existe, retornar 200 e não reprocessar.
3. Aplicar a transição de estado do `Payment` e do `Contract` numa transação.
4. Responder rápido; trabalho pesado em fila se necessário.

## Casos obrigatórios (cada um com teste)
- Pagamento aprovado → contrato `PAID`.
- Recusado → contrato continua `AWAITING_PAYMENT`, cliente pode tentar de novo.
- Duplicado (mesmo contrato pago duas vezes) → idempotência impede; se ocorrer, estorno automático do segundo.
- Cancelamento antes da execução → reembolso conforme política (política **pendente**: deixar configurável).
- Reembolso parcial/total após disputa.
- Chargeback → contrato `DISPUTED`, registro para admin, evidências anexadas.
- Repasse pendente / liberado.

## Conciliação
Manter `financial_ledger` (somente inserção) com cada movimento: cobrança, taxa do provedor, comissão, repasse, estorno. Nunca atualizar ou apagar lançamentos — corrigir com lançamento inverso.
