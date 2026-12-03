
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class HealthService {
  constructor(
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  // CHECK BACKEND
  async checkBackend() {
    return {
      status: 'ok',
      message: 'LearnHub backend is running',
    };
  }

  // CHECK POSTGRESQL
  async checkDatabase() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;

      return {
        status: 'ok',
        database: 'connected',
      };
    } catch (error) {
      return {
        status: 'error',
        database: 'disconnected',
      };
    }
  }

  // CHECK REDIS
  async checkRedis() {
    try {
      const key = 'health:redis';

      await this.cacheManager.set(key, 'connected', 10000);

      const result = await this.cacheManager.get(key);

      if (result !== 'connected') {
        throw new Error('Redis check failed');
      }

      await this.cacheManager.del(key);

      return {
        status: 'ok',
        redis: 'connected',
      };
    } catch (error) {
      return {
        status: 'error',
        redis: 'disconnected',
      };
    }
  }

  // CHECK ALL SERVICES
  async checkAll() {
    const [backend, database, redis] = await Promise.all([
      this.checkBackend(),
      this.checkDatabase(),
      this.checkRedis(),
    ]);

    const status =
      database.status === 'ok' && redis.status === 'ok'
        ? 'ok'
        : 'error';

    return {
      status,
      services: {
        backend,
        database,
        redis,
      },
    };
  }
}
