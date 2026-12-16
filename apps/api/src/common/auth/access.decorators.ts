import type { Role } from '@conectae/shared';
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export const PUBLIC_KEY = 'public';

/** Papéis que podem usar a rota. Obrigatório em toda rota que não seja `@Public()`. */
export const Roles = (...roles: [Role, ...Role[]]) => SetMetadata(ROLES_KEY, roles);

/** Libera a rota sem login. Usar só quando for mesmo pública. */
export const Public = () => SetMetadata(PUBLIC_KEY, true);
