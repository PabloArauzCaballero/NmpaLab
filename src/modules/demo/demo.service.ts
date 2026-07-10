import { Injectable } from '@nestjs/common';
import { CreateMessageDto } from './dto/create-message.dto';

@Injectable()
export class DemoService {
  getOverview(): Record<string, unknown> {
    return {
      title: 'Laboratorio Nmap + NestJS',
      purpose:
        'Demostrar de forma local y autorizada la relación entre IP, puerto, servicio, HTTP, proxy inverso, base de datos y caché.',
      usefulUrls: {
        health: '/api/health',
        ports: '/api/demo/ports',
        infrastructure: '/api/infrastructure/status',
        swagger: '/docs',
      },
      safety:
        'Escanea solamente localhost, tu red de laboratorio o sistemas para los que tengas autorización explícita.',
    };
  }

  getPorts(): Array<Record<string, unknown>> {
    return [
      {
        port: 22,
        transport: 'TCP',
        commonService: 'SSH',
        purpose: 'Administración remota segura',
        typicalExposure: 'Restringida por IP/VPN; no necesaria para una web pública',
      },
      {
        port: 80,
        transport: 'TCP',
        commonService: 'HTTP',
        purpose: 'Tráfico web sin cifrar o redirección a HTTPS',
        typicalExposure: 'Público cuando se necesita HTTP',
      },
      {
        port: 443,
        transport: 'TCP',
        commonService: 'HTTPS',
        purpose: 'Tráfico web cifrado',
        typicalExposure: 'Público',
      },
      {
        port: 3000,
        transport: 'TCP',
        commonService: 'NestJS/Node.js en este laboratorio',
        purpose: 'API interna',
        typicalExposure: 'Privado detrás de Nginx',
      },
      {
        port: 5432,
        transport: 'TCP',
        commonService: 'PostgreSQL',
        purpose: 'Base de datos relacional',
        typicalExposure: 'Privado',
      },
      {
        port: 6379,
        transport: 'TCP',
        commonService: 'Redis',
        purpose: 'Caché y almacenamiento en memoria',
        typicalExposure: 'Privado',
      },
    ];
  }

  echo(dto: CreateMessageDto): Record<string, unknown> {
    return {
      received: dto.message,
      length: dto.message.length,
      processedAt: new Date().toISOString(),
      explanation:
        'El DTO y ValidationPipe verificaron que el cuerpo tenga únicamente una propiedad message válida.',
    };
  }

  getSecurityHeaders(): Record<string, unknown> {
    return {
      explanation:
        'Helmet añade cabeceras HTTP defensivas. Compruébalas con curl -I o con las herramientas del navegador.',
      expectedExamples: [
        'content-security-policy',
        'cross-origin-opener-policy',
        'x-content-type-options',
        'x-frame-options',
        'strict-transport-security cuando la respuesta viaja por HTTPS',
      ],
    };
  }
}
