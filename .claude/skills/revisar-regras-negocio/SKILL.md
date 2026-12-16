---
name: revisar-regras-negocio
description: Use antes de concluir qualquer mudança que toque propostas, contratações, preços, endereços, avaliações, pagamentos ou permissões da Conectaê, ou quando pedirem uma revisão do código. Checa o diff contra as regras invioláveis.
---

# Revisão de regras de negócio

Rode `git diff` (ou leia os arquivos alterados) e verifique item por item. Para cada um, responda OK / VIOLA / N/A com o arquivo e linha.

- [ ] Profissional não aprovado (`status != APPROVED`) consegue agir? Deve ser bloqueado.
- [ ] Alguma alteração de preço pós-aceite acontece sem aprovação do cliente?
- [ ] O snapshot da contratação (escopo, preço, comissão) pode ser alterado depois?
- [ ] Alguma proposta/histórico é sobrescrito ou deletado em vez de versionado?
- [ ] Endereço completo aparece em resposta para quem ainda não tem contratação paga? Confira selects do Prisma e serializers.
- [ ] Avaliação pode ser criada sem contratação `COMPLETED` ou mais de uma vez?
- [ ] Valores monetários usam inteiro em centavos em todo o caminho (banco, DTO, cálculo, frontend)?
- [ ] Ação de admin sem registro em `audit_log`?
- [ ] Rota nova sem guard de papel ou sem checagem de dono do recurso?
- [ ] Status alterado diretamente sem validar transição?
- [ ] Dado pessoal ou documento exposto em log, URL pública ou resposta desnecessária?
- [ ] Serviço de TI sem registro de autorização de acesso do cliente?

Ao final, liste só as violações com sugestão de correção. Se tudo OK, diga isso em uma linha.
