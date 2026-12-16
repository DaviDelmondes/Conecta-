import type { Role } from '@conectae/shared';
import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PUBLIC_KEY, ROLES_KEY } from './access.decorators.js';
import type { RequestWithUser } from './authenticated-user.js';

/** Guard global: nega tudo que não tiver `@Public()` ou `@Roles(...)` com um papel do usuário. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // O método vem antes da classe: a marcação mais específica decide.
    for (const target of [context.getHandler(), context.getClass()]) {
      const roles = this.reflector.get<Role[] | undefined>(ROLES_KEY, target);
      if (roles) return this.checkRole(context, roles);
      if (this.reflector.get<boolean | undefined>(PUBLIC_KEY, target)) return true;
    }
    throw new ForbiddenException('Acesso negado.');
  }

  private checkRole(context: ExecutionContext, roles: Role[]): boolean {
    const { user } = context.switchToHttp().getRequest<RequestWithUser>();
    if (!user) throw new UnauthorizedException('Entre na sua conta para continuar.');
    if (!user.roles.some((role) => roles.includes(role)))
      throw new ForbiddenException('Acesso negado.');
    return true;
  }
}
