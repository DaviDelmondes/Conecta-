---
name: revisar-regras-negocio
description: Use antes de concluir qualquer mudança que toque pedidos, orçamentos, preços, agendamento, técnicos, endereços, avaliações, pagamentos ou permissões da Conectaê, ou quando pedirem revisão de código. Checa o diff contra as regras invioláveis.
---

# Revisão de regras de negócio

Rode `git diff` (ou leia os arquivos alterados) e responda OK / VIOLA / N/A para cada item, com arquivo e linha.

- [ ] Surgiu algo de marketplace? (propostas de vários técnicos, contraproposta, lista/escolha de técnico, split, comissão) → deve ser removido.
- [ ] O cliente consegue escolher ou listar técnicos?
- [ ] Técnico consegue ver pedido que não está atribuído a ele?
- [ ] Técnico ou qualquer fluxo altera preço sem um orçamento aprovado pelo cliente?
- [ ] O snapshot de preço/escopo do pedido pode ser alterado depois de aprovado?
- [ ] Pedido vai para `SCHEDULED`/`IN_PROGRESS` sem estar pago (sem regra explícita)?
- [ ] Endereço completo aparece para quem não é admin nem técnico atribuído? Confira selects do Prisma e serializers.
- [ ] Avaliação sem pedido `COMPLETED` ou duplicada?
- [ ] Dinheiro fora de centavos inteiros em algum ponto (banco, DTO, cálculo, frontend)?
- [ ] Ação de admin sem `audit_log`?
- [ ] Rota sem guard de papel ou sem checagem de dono/atribuição?
- [ ] Status alterado sem validar a transição?
- [ ] Dado pessoal em log, URL pública ou resposta desnecessária?
- [ ] Atendimento de TI sem registro de autorização de acesso e aviso de backup?

No final, liste só as violações com sugestão de correção. Se tudo OK, diga em uma linha.
