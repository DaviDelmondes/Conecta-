---
name: migracao-prisma
description: Use ao alterar o schema.prisma da Conectaê ou criar migrations — novas tabelas, colunas, enums, índices ou mudanças de relação.
---

# Mudança de schema Prisma

1. Antes de editar, leia o model afetado e quem o usa (`grep` pelo nome do model).
2. Convenções:
   - Models em PascalCase singular, tabelas mapeadas em snake_case plural (`@@map("service_orders")`).
   - `id String @id @default(uuid())`, `createdAt`, `updatedAt` em todo model.
   - Dinheiro: `Int` com sufixo `Cents` (`priceCents`).
   - Status como `enum`, nunca string livre.
   - Dados históricos (pedidos, orçamentos, histórico de status, ledger, audit) **sem cascade delete**.
   - Índices para FKs e campos de busca frequente (status, technicianId, startsAt).
3. Nunca editar uma migration já aplicada. Sempre criar nova: `pnpm --filter api prisma migrate dev --name <descricao_curta>`.
4. Mudança destrutiva (remover/renomear coluna, mudar tipo): fazer em etapas (adicionar nova → migrar dados → remover antiga) e avisar o usuário antes.
5. Campos com dado pessoal (CPF/CNPJ, telefone, endereço): avalie se precisam mesmo existir e marque com comentário `/// PII`.
6. Rode `pnpm --filter api prisma generate` e os testes; atualize seeds se necessário.
