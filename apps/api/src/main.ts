import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

const DEFAULT_PORT = 3001;

const app = await NestFactory.create(AppModule);
const port = app.get(ConfigService).get<string>('PORT') ?? DEFAULT_PORT;
await app.listen(port);
