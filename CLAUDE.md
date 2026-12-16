# CLAUDE.md — Conectaê

> Precisou? Conectaê! — Encontre. Compare. Contrate.

Marketplace de serviços que conecta clientes (pessoa física ou empresa) a profissionais **convidados/aprovados**. Operação inicial: São Paulo e região metropolitana.

**Lançamento (Fase 1):** somente a categoria **Tecnologia / suporte de TI**, e os profissionais são apenas os fundadores e colegas de suporte de TI (equipe fechada). Não há análise de profissionais externos nesta fase. Mesmo assim, o sistema de convite/aprovação deve existir desde o início (o admin cadastra a equipe por convite), porque a abertura para outros profissionais e categorias virá depois — não remover nem "simplificar" essa estrutura. Categorias devem ser dados no banco, não enums fixos, para novas categorias entrarem sem migration.

**Diretriz mobile:** um app nativo (Expo / React Native em `apps/mobile`) poderá ser criado no futuro consumindo a mesma API. Portanto, **toda regra de negócio, validação e permissão fica na API** — o frontend web nunca é a única barreira para uma regra.

Responda e escreva comentários, commits e documentação em **português do Brasil**. Nomes de código (variáveis, funções, tabelas) em **inglês**; termos de domínio podem ser mapeados no glossário abaixo.

---

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | Next.js (App Router) + React + TypeScript + Tailwind CSS |
| Backend | NestJS + TypeScript |
| Banco | PostgreSQL (hospedado no Supabase, via `DATABASE_URL` no `.env`; sem Docker). **Ainda não configurado** |
| ORM | Prisma |
| Arquivos | Armazenamento privado (S3-compatível), acesso só por URL assinada |
| Pagamentos | Provedor de marketplace com split (**ainda não escolhido** — isolar atrás de interface) |

Arquitetura: **monólito modular**. Nada de microserviços. Módulos se comunicam por services/interfaces públicas, nunca acessando tabelas de outro módulo diretamente.

## Estrutura do repositório

```
apps/
  web/          # Next.js — painéis cliente, profissional e admin
  api/          # NestJS — API REST
packages/
  shared/       # tipos, enums, schemas de validação compartilhados
prisma/         # schema.prisma e migrations (dentro de apps/api se preferir)
docs/           # PRD, decisões (ADRs), fluxos
```

Módulos do backend (`apps/api/src/modules/`):
`auth`, `users`, `invites`, `categories`, `service-requests`, `proposals`, `chat`, `contracts`, `payments`, `reviews`, `complaints`, `admin`, `audit`, `files`.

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
- **Web em modo demonstração (temporário):** as telas ainda não chamam a api. As regras em `apps/web/src/lib/demo/domain.ts` só servem à demonstração; não ampliar. Cada módulo criado na api substitui a parte correspondente.
- **GitHub Pages:** cada push na `main` publica a web estática (`.github/workflows/pages.yml`). Por isso as telas de detalhe usam `?id=` em vez de rotas dinâmicas (`[id]`), e links internos usam `Link`, `Form` ou `router`. Testar a versão estática só pela saída do GitHub: gerada no Windows, o Next grava arquivos com nomes errados e algumas telas abrem vazias (`pnpm dev` não é afetado).
- TODO: Prisma e banco ficam para depois; `pnpm prisma ...` ainda não existe. Nunca editar migrations já aplicadas.

---

## Papéis e acesso

- **CLIENT** — cadastro aberto. Cria solicitações, recebe propostas, negocia, contrata, paga, avalia, reclama.
- **PROFESSIONAL** — **sem cadastro público**. Só entra por convite ou aprovação manual do admin. Status: `INVITED → PENDING_REVIEW → APPROVED | REJECTED`, e `SUSPENDED` / `REMOVED`.
- **ADMIN** — convites, aprovações, documentos, categorias, comissões, pagamentos, reclamações, suspensões, relatórios.

Um usuário pode ser PF ou PJ (`personType: INDIVIDUAL | COMPANY`). Toda rota da API exige guard de papel explícito; padrão é negar.

## Regras de negócio invioláveis

Qualquer código que toque estes pontos deve ter teste cobrindo a regra.

1. Profissional só envia proposta se `status = APPROVED` e atua na categoria da solicitação.
2. Toda **alteração de preço** após aceite exige aprovação explícita do cliente. Profissional não cobra extra sem autorização.
3. A contratação grava um **snapshot imutável** do escopo, preço e comissão aceitos.
4. **Histórico de propostas e alterações nunca é apagado** — versionar, não sobrescrever.
5. **Endereço completo é privado.** Antes da contratação paga, o profissional só vê bairro/município. Nunca expor endereço em listagens ou respostas públicas.
6. **Avaliação só existe vinculada a uma contratação concluída**, uma por lado por contratação. Não editável pelo avaliado.
7. Comissão é configurável pelo admin (por categoria ou global); o percentual vigente é copiado para a contratação no momento do aceite.
8. Ações administrativas (aprovar, suspender, reembolsar, alterar comissão) geram registro em `audit_log` com autor, data, antes/depois.
9. Serviços de TI exigem **autorização expressa do cliente** para acesso a equipamentos/dados, registrada na contratação (incluindo aviso de backup antes de formatação).

## Dinheiro e pagamentos

- Valores sempre em **centavos (inteiro)**. Nunca `float`. Moeda BRL.
- A Conectaê **não mantém carteira própria** nem guarda saldo de terceiros. Tudo via provedor com split.
- Integração atrás de uma interface `PaymentProvider` (adapter). Não acoplar a nenhum provedor específico.
- Webhooks: validar assinatura, processar de forma **idempotente** (chave de evento única), registrar payload bruto.
- Preferir liberação do repasse **após confirmação do cliente ou prazo** (custódia do provedor), para permitir reembolso em disputas.
- Tratar: recusa, duplicidade, estorno, reembolso parcial/total, chargeback, repasse pendente, cancelamento.

## Máquinas de estado (resumo)

- **ServiceRequest:** `DRAFT → OPEN → NEGOTIATING → CONTRACTED` | `CANCELLED` | `EXPIRED`
- **Proposal:** `SENT → COUNTERED → ACCEPTED | DECLINED | WITHDRAWN | EXPIRED`
- **Contract:** `AWAITING_PAYMENT → PAID → IN_PROGRESS → AWAITING_CONFIRMATION → COMPLETED` | `CANCELLED` | `DISPUTED`
- **Payment:** `PENDING → APPROVED | DECLINED` → `REFUNDED | PARTIALLY_REFUNDED | CHARGEBACK`
- **Complaint:** `OPEN → UNDER_REVIEW → RESOLVED | REJECTED`

Transições só por métodos de domínio que validam o estado atual. Nunca `update({ status })` solto.

## Segurança e LGPD

- Senhas com hash forte (argon2 ou bcrypt). Nada de dados sensíveis em logs.
- Documentos de profissionais em bucket privado; download só via URL assinada de curta duração e apenas para admin/dono.
- Validação de entrada em toda borda (DTOs com class-validator no Nest; zod no web).
- Dados pessoais: coletar só o necessário; prever exportação e exclusão/anonimização.
- Rate limiting em login, cadastro e envio de mensagens.

## Convenções de código

- TypeScript estrito (`strict: true`). Sem `any` sem justificativa em comentário.
- Backend: controller fino → service com regra → Prisma. Regras de negócio no service/domínio, nunca no controller.
- Erros de domínio como exceções tipadas mapeadas para HTTP no filtro global.
- Testes: unitários para regras e transições de estado; e2e para fluxos críticos (contratação, pagamento, reembolso).
- Commits no padrão Conventional Commits, em português: `feat(proposals): permite contraproposta`.
- Não adicionar dependências novas sem explicar o motivo.

## Decisões pendentes — não invente

Se a tarefa depender de algo abaixo, **pergunte** ou deixe configurável com TODO:
percentual da comissão · provedor de pagamento · subcategorias de TI do lançamento · política de cancelamento e reembolso (prazos, multas) · regras de expiração de solicitações/propostas.

## Glossário

| Domínio (PT) | Código (EN) |
|---|---|
| Solicitação | ServiceRequest |
| Proposta / Contraproposta | Proposal / counter |
| Contratação | Contract |
| Repasse | Payout |
| Reclamação | Complaint |
| Convite | Invite |
| Avaliação | Review |

## Escopo do MVP

Contas (cliente aberto, profissional por convite, aprovação manual, PF/PJ, permissões) · Marketplace (categorias, solicitações, anexos, localização, presencial/remoto, propostas, contraproposta, chat) · Contratação e pagamento (aceite com escopo, registro, integração, split, histórico, cancelamento/reembolso) · Operação (status, avaliações, reclamações, painel admin, convites, auditoria).

Fora do MVP: cadastro público de profissionais, categorias além de TI, app nativo, expansão para outras cidades.
