import 'reflect-metadata';

import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { ApiHttpExceptionFilter } from './infrastructure/http/api-http-exception.filter';

const DEFAULT_PORT = 3000;
const DEFAULT_CORS_ORIGIN = 'http://localhost:4200';

function resolvePort(): number {
  const configured = process.env.PORT?.trim();
  if (configured === undefined || configured.length === 0) {
    return DEFAULT_PORT;
  }
  const port = Number(configured);
  return Number.isInteger(port) && port > 0 && port <= 65535 ? port : DEFAULT_PORT;
}

function resolveCorsOrigins(): string[] {
  const configured = process.env.CORS_ORIGIN?.trim();
  const origins = (configured && configured.length > 0 ? configured : DEFAULT_CORS_ORIGIN)
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
  return origins.length > 0 ? origins : [DEFAULT_CORS_ORIGIN];
}

export async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);
  const corsOrigins = resolveCorsOrigins();

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'Cache-Control', 'Last-Event-ID'],
    maxAge: 600,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: false,
      },
    }),
  );
  app.useGlobalFilters(app.get(ApiHttpExceptionFilter));
  app.enableShutdownHooks();

  const port = resolvePort();
  await app.listen(port, '0.0.0.0');
  logger.log(`API escuchando en http://localhost:${port}/api`);
  logger.log(`Orígenes CORS permitidos: ${corsOrigins.join(', ')}`);
}

if (require.main === module) {
  bootstrap().catch((error: unknown) => {
    const logger = new Logger('Bootstrap');
    const detail = error instanceof Error ? error.stack ?? error.message : String(error);
    logger.error(`No fue posible iniciar la API: ${detail}`);
    process.exitCode = 1;
  });
}