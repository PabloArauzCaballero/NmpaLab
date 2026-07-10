import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get(ConfigService);

  app.use(helmet());
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const allowedOrigins = config
    .get<string>('CORS_ORIGIN', 'http://localhost:8080,http://localhost:8443')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
    credentials: false,
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Nmap + NestJS Security Lab')
    .setDescription(
      'API local para demostrar hosts, puertos, servicios, cabeceras de seguridad y la diferencia entre una arquitectura segura e insegura.',
    )
    .setVersion('1.0.0')
    .addTag('health', 'Disponibilidad del servidor')
    .addTag('demo', 'Ejemplos didácticos de HTTP y validación')
    .addTag('infrastructure', 'Estado de PostgreSQL y Redis')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, {
    customSiteTitle: 'Nmap Nest Lab',
  });

  const port = config.get<number>('PORT', 3000);
  await app.listen(port, '0.0.0.0');
}

void bootstrap();
