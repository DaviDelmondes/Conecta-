/** Erros de regra de negócio. Não conhecem HTTP: a conversão é feita no `DomainErrorFilter`. */
export abstract class DomainError extends Error {
  abstract readonly code: string;
}

/** Também para recursos de outra pessoa, quando não se deve revelar que existem. */
export class NotFoundError extends DomainError {
  readonly code = 'NOT_FOUND';
}

export class NotAllowedError extends DomainError {
  readonly code = 'NOT_ALLOWED';
}

/** O estado atual não permite a ação (transição inválida, registro duplicado). */
export class ConflictError extends DomainError {
  readonly code = 'CONFLICT';
}

export class BusinessRuleError extends DomainError {
  readonly code = 'BUSINESS_RULE';
}
