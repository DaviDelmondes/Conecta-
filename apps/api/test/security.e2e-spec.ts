import type { Role } from '@conectae/shared';
import { Controller, Get, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { NextFunction, Response } from 'express';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { Public, Roles } from '../src/common/auth/access.decorators.js';
import type { RequestWithUser } from '../src/common/auth/authenticated-user.js';
import {
  BusinessRuleError,
  ConflictError,
  NotAllowedError,
  NotFoundError,
} from '../src/common/errors/domain-error.js';

const errors = {
  'not-found': new NotFoundError('a'),
  'not-allowed': new NotAllowedError('b'),
  conflict: new ConflictError('c'),
  rule: new BusinessRuleError('d'),
  unexpected: new Error('segredo interno'),
};

@Controller('probe')
class ProbeController {
  @Get('unmarked')
  unmarked() {
    return 'ok';
  }

  @Roles('ADMIN')
  @Get('admin')
  admin() {
    return 'ok';
  }
}

/** Rota restrita dentro de um controller público continua restrita. */
@Public()
@Controller('public-probe')
class PublicProbeController {
  @Roles('ADMIN')
  @Get('admin')
  admin() {
    return 'ok';
  }
}

describe('proteções globais', () => {
  let app: INestApplication<App>;
  let roles: Role[] | undefined;

  beforeEach(async () => {
    roles = undefined;
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [ProbeController, PublicProbeController],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    // Faz o papel da futura autenticação.
    app.use((req: RequestWithUser, _res: Response, next: NextFunction) => {
      if (roles) req.user = { id: 'teste', roles };
      next();
    });
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  const get = (path: string) => request(app.getHttpServer()).get(path);

  it('nega rota sem marcação, até para admin', async () => {
    await get('/probe/unmarked').expect(403);
    roles = ['ADMIN'];
    await get('/probe/unmarked').expect(403);
  });

  it.each(['/probe/admin', '/public-probe/admin'])('exige o papel certo em %s', async (path) => {
    await get(path).expect(401);
    roles = ['CLIENT'];
    await get(path).expect(403);
    roles = ['TECHNICIAN'];
    await get(path).expect(403);
    roles = ['ADMIN'];
    await get(path).expect(200);
    roles = ['TECHNICIAN', 'ADMIN'];
    await get(path).expect(200);
  });

  it('não aceita papel enviado pelo cliente', async () => {
    await get('/probe/admin?role=ADMIN').set('role', 'ADMIN').expect(401);
  });

  it('bloqueia o excesso de requisições', async () => {
    for (let i = 0; i < 100; i++) await get('/health').expect(200);
    await get('/health').expect(429);
  });
});

describe('erros de domínio', () => {
  it.each([
    ['not-found', 404, 'NOT_FOUND'],
    ['not-allowed', 403, 'NOT_ALLOWED'],
    ['conflict', 409, 'CONFLICT'],
    ['rule', 422, 'BUSINESS_RULE'],
  ] as const)('%s vira HTTP %i', async (key, status, code) => {
    const response = await failWith(errors[key]);
    expect(response.status).toBe(status);
    expect(response.body).toEqual({ statusCode: status, code, message: errors[key].message });
  });

  it('erro inesperado vira 500 sem expor detalhes', async () => {
    const response = await failWith(errors.unexpected);
    expect(response.status).toBe(500);
    expect(response.text).not.toContain('segredo');
  });
});

async function failWith(error: Error) {
  @Public()
  @Controller('fail')
  class FailController {
    @Get()
    fail(): never {
      throw error;
    }
  }
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
    controllers: [FailController],
  }).compile();
  const app = moduleRef.createNestApplication<INestApplication<App>>({ logger: false });
  await app.init();
  try {
    return await request(app.getHttpServer()).get('/fail');
  } finally {
    await app.close();
  }
}
