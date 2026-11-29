import { NestFactory } from '@nestjs/core';
import { fileURLToPath } from 'node:url';
import { AppModule } from './app.module.js';

async function bootstrap() {
  try {
    process.loadEnvFile(
      fileURLToPath(new URL('../../.env.local', import.meta.url)),
    );
  } catch {
    // Production hosts normally inject env vars directly.
  }

  const app = await NestFactory.create(AppModule);

  // Scope CORS to known frontend origins when configured; read-only API, GET only.
  const corsOrigin = process.env.CORS_ORIGIN?.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.enableCors({
    origin: corsOrigin && corsOrigin.length > 0 ? corsOrigin : true,
    methods: ['GET'],
  });

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
