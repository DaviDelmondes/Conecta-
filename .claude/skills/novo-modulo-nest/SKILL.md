---
name: novo-modulo-nest
description: Use ao criar ou estender um módulo do backend NestJS da Conectaê (controller, service, DTOs, guards, testes). Garante o padrão de camadas, permissões e validação do projeto.
---

# Criar/estender módulo NestJS

1. Leia o CLAUDE.md (seções Regras de negócio, Papéis, Convenções).
2. Estrutura em `apps/api/src/modules/<nome>/`:
   ```
   <nome>.module.ts
   <nome>.controller.ts
   <nome>.service.ts
   dto/create-<x>.dto.ts, update-<x>.dto.ts
   <nome>.service.spec.ts
   ```
3. Controller:
   - Só recebe, valida (DTO) e delega. Sem regra de negócio.
   - Toda rota com `@Roles(...)` explícito. Sem rota pública por acidente.
   - Verificar **propriedade do recurso** (o cliente só vê os próprios pedidos; o técnico, só os atribuídos a ele) no service.
4. DTOs com `class-validator`; nunca aceitar `status`, `price`, `technicianId` (fora da rota de atribuição do admin) ou `userId` vindos do corpo quando o servidor deve decidir.
5. Service:
   - Mudanças de status só via métodos que validam a transição (ver máquinas de estado no CLAUDE.md).
   - Operações que mexem em mais de uma tabela dentro de `prisma.$transaction`.
   - Ações administrativas chamam `AuditService.log(...)`.
6. Não acessar tabelas de outro módulo direto — injete o service exportado.
7. Testes: cada regra de negócio e cada transição inválida deve ter um teste que falha se a regra for quebrada.
8. Rode lint e testes do pacote antes de concluir e resuma o que foi criado.
