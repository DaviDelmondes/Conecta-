import { APP_NAME, type HealthResponse } from '@conectae/shared';
import { Controller, Get } from '@nestjs/common';
import { Public } from '../common/auth/access.decorators.js';

/** Rota pública de propósito: usada só para verificar se a API está no ar. */
@Public()
@Controller('health')
export class HealthController {
  @Get()
  check(): HealthResponse {
    return { status: 'ok', service: APP_NAME };
  }
}
