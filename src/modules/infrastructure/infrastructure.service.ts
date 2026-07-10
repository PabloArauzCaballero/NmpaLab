import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import { createClient, RedisClientType } from 'redis';

interface CheckResult {
  status: 'up' | 'down';
  latencyMs: number;
  detail: string;
}

@Injectable()
export class InfrastructureService implements OnModuleDestroy {
  private readonly logger = new Logger(InfrastructureService.name);
  private readonly pool: Pool;
  private redisClient: RedisClientType | null = null;

  constructor(private readonly config: ConfigService) {
    this.pool = new Pool({
      host: this.config.get<string>('POSTGRES_HOST', 'localhost'),
      port: this.config.get<number>('POSTGRES_PORT', 5432),
      database: this.config.get<string>('POSTGRES_DB', 'nmap_lab'),
      user: this.config.get<string>('POSTGRES_USER', 'nmap_user'),
      password: this.config.get<string>('POSTGRES_PASSWORD', 'nmap_password'),
      connectionTimeoutMillis: 1200,
      max: 2,
    });
  }

  async getStatus(): Promise<Record<string, unknown>> {
    const [postgres, redis] = await Promise.all([
      this.checkPostgres(),
      this.checkRedis(),
    ]);

    return {
      api: { status: 'up', port: this.config.get<number>('PORT', 3000) },
      postgres,
      redis,
      architecturalMeaning: {
        secureMode:
          'La API puede hablar con PostgreSQL y Redis por la red interna, aunque esos puertos no estén publicados al host.',
        insecureMode:
          'Los mismos servicios se publican al host únicamente para observar con Nmap por qué aumenta la superficie expuesta.',
      },
      checkedAt: new Date().toISOString(),
    };
  }

  private async checkPostgres(): Promise<CheckResult> {
    const startedAt = performance.now();
    try {
      const result = await this.pool.query<{ database: string }>(
        'SELECT current_database() AS database',
      );
      return {
        status: 'up',
        latencyMs: Math.round(performance.now() - startedAt),
        detail: `Conectado a ${result.rows[0]?.database ?? 'PostgreSQL'}`,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error desconocido';
      this.logger.warn(`PostgreSQL no disponible: ${message}`);
      return {
        status: 'down',
        latencyMs: Math.round(performance.now() - startedAt),
        detail: message,
      };
    }
  }

  private async checkRedis(): Promise<CheckResult> {
    const startedAt = performance.now();
    try {
      if (!this.redisClient) {
        this.redisClient = createClient({
          socket: {
            host: this.config.get<string>('REDIS_HOST', 'localhost'),
            port: this.config.get<number>('REDIS_PORT', 6379),
            connectTimeout: 1200,
            reconnectStrategy: false,
          },
        });
        this.redisClient.on('error', (error) => {
          this.logger.warn(`Redis: ${error.message}`);
        });
      }

      if (!this.redisClient.isOpen) {
        await this.redisClient.connect();
      }

      const response = await this.redisClient.ping();
      return {
        status: 'up',
        latencyMs: Math.round(performance.now() - startedAt),
        detail: `Redis respondió ${response}`,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error desconocido';
      if (this.redisClient?.isOpen) {
        await this.redisClient.disconnect();
      }
      this.redisClient = null;
      return {
        status: 'down',
        latencyMs: Math.round(performance.now() - startedAt),
        detail: message,
      };
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
    if (this.redisClient?.isOpen) {
      await this.redisClient.quit();
    }
  }
}
