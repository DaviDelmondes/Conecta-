# CLAUDE.md — Conectaê

> Precisou? Conectaê!

## O que é

A Conectaê é uma **empresa de serviços de TI com equipe própria**, e esta plataforma é o canal digital dela. Operação inicial: São Paulo e região metropolitana.

**NÃO é um marketplace.** O cliente não escolhe profissional, não recebe propostas de vários técnicos, não compara nem negocia com técnicos. Ele pede um serviço **para a Conectaê**, e a Conectaê define preço, agenda e qual técnico da equipe vai atender.

Não implemente (e remova se existir): propostas de múltiplos profissionais, contrapropostas, listagem/comparação de profissionais, perfil público de técnico para escolha, cadastro de profissionais externos, split de pagamento entre profissionais, comissão de marketplace.

Responda e escreva comentários, commits e documentação em **português do Brasil**. Nomes de código em **inglês** (ver glossário).

## Como funciona para o cliente

1. Cria conta (pessoa física ou empresa) — acesso aberto.
2. Escolhe um serviço do **catálogo** (ex.: formatação, limpeza/manutenção, instalação de rede) **ou** descreve um problema em "Outro problema / preciso de diagnóstico".
3. Informa modalidade (presencial ou remoto), endereço (se presencial), fotos/descrição e sugestões de data/horário.
4. **Preço:**
   - Serviço do catálogo → preço fixo já exibido (pode ter adicionais definidos no catálogo).
   - Diagnóstico/outro → a Conectaê (admin) envia **um orçamento** para o cliente aprovar ou recusar.
5. Cliente aprova e paga pela plataforma.
6. Conectaê confirma o agendamento. O cliente vê "Técnico Conectaê" e, depois de atribuído, o **nome do técnico que vai ao local** (por segurança), mas não escolhe quem.
7. Acompanha o status, recebe o relatório do atendimento, confirma a conclusão e avalia **a Conectaê** (o atendimento).

## Papéis

- **CLIENT** — cadastro aberto. Pede serviços, aprova orçamento, paga, acompanha, avalia, abre reclamação.
- **TECHNICIAN** — membro da equipe Conectaê. Criado só pelo admin (convite). Vê apenas os chamados **atribuídos a ele**: dados para atendimento, checklist, registro de execução, relatório final, fotos.
- **ADMIN** — gestão: catálogo e preços, orçamentos, agenda, atribuição de técnicos, pagamentos, reembolsos, reclamações, usuários, relatórios.

Um usuário da equipe pode ser ADMIN e TECHNICIAN ao mesmo tempo (no início, os próprios fundadores). Toda rota exige guard de papel explícito; padrão é negar.

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | Next.js (App Router) + React + TypeScript + Tailwind CSS |
| Backend | NestJS + TypeScript |
| Banco | PostgreSQL (Supabase), via `DATABASE_URL` no `.env` — sem Docker |
| ORM | Prisma |
| Arquivos | Armazenamento privado, acesso só por URL assinada |
| Pagamentos | Provedor de pagamento (**ainda não escolhido**) atrás de interface |

Arquitetura: **monólito modular**.

**Diretriz mobile:** um app nativo (Expo, `apps/mobile`) poderá consumir a mesma API no futuro — provavelmente primeiro para os técnicos. Portanto **toda regra de negócio, validação e permissão fica na API**; o frontend nunca é a única barreira.

## Estrutura

```
apps/web      # Next.js — área do cliente (/cliente), do técnico (/tecnico) e admin (/admin)
apps/api      # NestJS
packages/shared
docs/
```

Módulos do backend (`apps/api/src/modules/`):
`auth`, `users`, `catalog`, `service-orders`, `quotes`, `scheduling`, `payments`, `reports` (relatório de atendimento), `reviews`, `complaints`, `admin`, `audit`, `files`, `notifications`.

## Comandos

Requisitos: Node 24.15+ e pnpm 12 (`npm i -g pnpm`). Rodar sempre na raiz.

```bash
pnpm install
pnpm dev                 # sobe web (http://localhost:3000) + api (http://localhost:3001/health)
pnpm build               # compila shared, api e web
pnpm test                # todos os testes (Vitest)
pnpm lint
pnpm typecheck
pnpm format              # aplica o Prettier (format:check só confere)

pnpm --filter api test   # um pacote só: api | web | @conectae/shared
```

- Variáveis da api: copiar `apps/api/.env.example` para `apps/api/.env` (opcional por enquanto).
- `packages/shared` é consumido compilado (`dist/`). Os scripts da raiz já o compilam; ao usar `--filter` num clone novo, rode antes `pnpm build:shared`.
- A api é ESM: imports relativos levam extensão `.js` (`./app.module.js`).
- **Permissões na api:** rota sem `@Roles(...)` ou `@Public()` é negada. Erros de regra são `DomainError` (`src/common/errors`), convertidos em HTTP pelo filtro global.
- **Web em modo demonstração (temporário):** as telas ainda não chamam a api. As regras em `apps/web/src/lib/demo/domain.ts` só servem à demonstração; cada módulo criado na api substitui a parte correspondente.
- **GitHub Pages:** cada push na `main` publica a web estática (`.github/workflows/pages.yml`). Por isso as telas de detalhe usam `?id=` em vez de rotas dinâmicas (`[id]`), e links internos usam `Link`, `Form` ou `router`. Testar a versão estática só pela saída do GitHub: gerada no Windows, o Next grava arquivos com nomes errados e algumas telas abrem vazias.
- TODO: Prisma e banco ficam para depois; `pnpm --filter api prisma ...` ainda não existe. Nunca editar migrations já aplicadas.

---

## Regras de negócio invioláveis

1. O cliente **nunca escolhe** técnico e nunca vê lista de técnicos. Atribuição é feita só pelo admin.
2. Preço exibido/aprovado é gravado como **snapshot imutável** no pedido (itens, valores, escopo).
3. Qualquer **valor adicional** descoberto no atendimento vira um orçamento complementar que **o cliente precisa aprovar** antes de ser executado ou cobrado. Técnico não altera preço.
4. Pedido só vai para atendimento depois de pago (ou com regra explícita de pagamento definida pelo admin).
5. **Endereço completo** só é visível para o admin e para o técnico atribuído àquele pedido.
6. Técnico só acessa pedidos atribuídos a ele; perde acesso a dados pessoais do cliente após a conclusão (exceto histórico mínimo).
7. **Avaliação** só existe para pedido concluído, uma por pedido.
8. Histórico de status, orçamentos e alterações **nunca é apagado** — versionar.
9. Toda ação administrativa (preço, atribuição, reembolso, cancelamento, suspensão) gera `audit_log`.
10. Serviços de TI exigem **autorização expressa do cliente** para acesso a equipamento/dados e **aviso de backup** antes de formatação, registrados no pedido. O técnico não copia dados do cliente.

## Máquinas de estado

**ServiceOrder (pedido/chamado):**
```
CATALOG:    REQUESTED → AWAITING_PAYMENT
DIAGNOSIS:  REQUESTED → QUOTE_SENT → (QUOTE_DECLINED | AWAITING_PAYMENT)
AWAITING_PAYMENT → PAID → SCHEDULED → IN_PROGRESS → AWAITING_CONFIRMATION → COMPLETED
Qualquer estado antes de IN_PROGRESS → CANCELLED
IN_PROGRESS / AWAITING_CONFIRMATION / COMPLETED → DISPUTED (via reclamação)
PAID / SCHEDULED → DISPUTED (só por contestação no cartão)
DISPUTED → IN_PROGRESS (refazer) | COMPLETED (com ou sem reembolso parcial) | CANCELLED (reembolso total)
```
- `QUOTE_DECLINED` e `CANCELLED` encerram o pedido.
- **Quote:** `DRAFT → SENT → APPROVED | DECLINED | EXPIRED` (complementares seguem o mesmo fluxo)
- **Payment:** `PENDING → APPROVED | DECLINED` → `REFUNDED | PARTIALLY_REFUNDED | CHARGEBACK`
- **Complaint:** `OPEN → UNDER_REVIEW → RESOLVED | REJECTED`

Transições só por métodos de domínio que validam o estado atual.

## Dinheiro

- Valores em **centavos (Int)**. Nunca `float`.
- O cliente paga **a Conectaê**. Não há split nem repasse automático para técnicos (pagamento da equipe é interno da empresa, fora do sistema no MVP).
- Provedor atrás de `PaymentProvider`. Webhooks com assinatura validada e processamento idempotente.
- Ledger financeiro somente-inserção para conciliação.

## Segurança e LGPD

- Hash de senha forte; nada sensível em logs.
- Fotos/arquivos em bucket privado, URL assinada curta.
- Validação em toda borda (class-validator na API, zod no web).
- Coletar o mínimo; prever exportação e anonimização.
- Rate limiting em login, cadastro e criação de pedidos.

## Convenções

- TypeScript `strict`. Controller fino → service com regra → Prisma.
- Testes unitários para regras e transições; e2e para pedido → pagamento → atendimento → conclusão.
- Conventional Commits em português.
- Não adicionar dependências sem explicar.

## Decisões pendentes — não invente

Pergunte ou deixe configurável com TODO: itens e preços do catálogo · provedor de pagamento · política de cancelamento/reembolso · área de atendimento presencial (cidades/bairros, taxa de deslocamento) · horários de atendimento · garantia do serviço (prazo).

## Glossário

| Domínio | Código |
|---|---|
| Pedido / chamado | ServiceOrder |
| Catálogo de serviços | CatalogItem |
| Orçamento | Quote |
| Agendamento | Schedule |
| Técnico | Technician |
| Relatório de atendimento | ServiceReport |
| Reclamação | Complaint |
| Avaliação | Review |

## Escopo do MVP

Cliente: cadastro/login, catálogo, pedir serviço (catálogo ou diagnóstico), aprovar orçamento, pagar, acompanhar status, ver relatório, confirmar, avaliar, reclamar.
Técnico: meus atendimentos, detalhes, iniciar/concluir, checklist, fotos, relatório.
Admin: catálogo e preços, fila de pedidos, enviar orçamento, agendar e atribuir técnico, pagamentos e reembolsos, reclamações, usuários, auditoria.

Fora do MVP: app nativo, profissionais externos, outras categorias além de TI, outras cidades, planos/contratos recorrentes para empresas (forte candidato para a fase seguinte).
