---
name: fluxo-financeiro
description: Use ao trabalhar no módulo payments da Conectaê — cobrança do cliente, webhooks, estornos, reembolsos, chargebacks e conciliação.
---

# Fluxo financeiro

## Princípios
- O cliente paga **a Conectaê**. Não existe split nem repasse para técnicos no sistema.
- Dinheiro em **centavos (Int)**.
- O valor cobrado vem sempre do snapshot do pedido + orçamentos complementares **aprovados**. Nunca do frontend.
- Provedor ainda não escolhido: todo acesso via `PaymentProvider` em `modules/payments/providers/`, com um `FakePaymentProvider` para dev e testes.

## Interface mínima
```ts
interface PaymentProvider {
  createCharge(input: { orderId: string; amountCents: number; method: 'PIX' | 'CARD'; idempotencyKey: string }): Promise<ChargeResult>;
  refund(input: { chargeId: string; amountCents?: number; idempotencyKey: string }): Promise<RefundResult>;
  parseWebhook(rawBody: Buffer, headers: Record<string, string>): WebhookEvent; // valida assinatura
}
```

## Webhooks
1. Validar assinatura; rejeitar se inválida.
2. Gravar evento bruto em `payment_events` com `providerEventId` único; se já existe, responder 200 sem reprocessar.
3. Atualizar `Payment` e `ServiceOrder` numa transação.

## Casos obrigatórios (cada um com teste)
- Aprovado → pedido `PAID`.
- Recusado → pedido continua `AWAITING_PAYMENT`.
- Pagamento duplicado → idempotência impede; se ocorrer, estorno do segundo.
- Orçamento complementar aprovado → nova cobrança vinculada ao mesmo pedido.
- Cancelamento antes do atendimento → reembolso conforme política (**pendente**: configurável).
- Reembolso parcial/total após reclamação.
- Chargeback → pedido `DISPUTED`, alerta para admin.

## Conciliação
`financial_ledger` somente-inserção: cobrança, taxa do provedor, estorno, reembolso. Correções com lançamento inverso, nunca update/delete.
