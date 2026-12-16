import type { Role } from '@conectae/shared';
import type { Request } from 'express';

/** Usuário identificado pelo servidor. Nunca montar a partir do corpo da requisição. */
export interface AuthenticatedUser {
  id: string;
  /** A mesma pessoa pode ter mais de um papel (ex.: ADMIN e TECHNICIAN). */
  roles: readonly Role[];
}

/** TODO: `user` será preenchido pela autenticação do módulo `auth`. */
export type RequestWithUser = Request & { user?: AuthenticatedUser };
