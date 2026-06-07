import { Controller, Get } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import Redis from 'ioredis';

@Controller('health')
export class HealthController {
  private redis: Redis;

  constructor(@InjectDataSource() private dataSource: DataSource) {
    this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
  }

  @Get()
  async check() {
    const startTime = Date.now();
    const uptime = Math.floor(process.uptime());

    // Check database connection
    let dbStatus = 'connected';
    try {
      await this.dataSource.query('SELECT 1');
    } catch (error) {
      dbStatus = 'error';
    }

    // Check Redis connection
    let redisStatus = 'connected';
    try {
      await this.redis.ping();
    } catch (error) {
      redisStatus = 'error';
    }

    return {
      status: 'ok',
      db: dbStatus,
      redis: redisStatus,
      uptime: uptime,
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    };
  }
}
