import { Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_PIPE } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { RolesGuard } from './common/auth/roles.guard.js';
import { DomainErrorFilter } from './common/errors/domain-error.filter.js';
import { HealthModule } from './health/health.module.js';

/** Limite geral por IP. Login, cadastro e mensagens terão limites menores, com `@Throttle()`. */
const RATE_LIMIT = { ttl: 60_000, limit: 100 };

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([RATE_LIMIT]),
    HealthModule,
  ],
  providers: [
    {
      provide: APP_PIPE,
      // Campos fora do DTO são recusados, não apenas ignorados.
      useValue: new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    },
    { provide: APP_FILTER, useClass: DomainErrorFilter },
    // Guards globais rodam nesta ordem: primeiro o limite, depois a permissão.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
