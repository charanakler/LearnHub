
import { Controller, Get } from '@nestjs/common';
import { HealthService } from './health.service';

@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  // CHECK BACKEND
  @Get()
  checkBackend() {
    return this.healthService.checkBackend();
  }

  // CHECK DATABASE
  @Get('database')
  checkDatabase() {
    return this.healthService.checkDatabase();
  }

  // CHECK REDIS
  @Get('redis')
  checkRedis() {
    return this.healthService.checkRedis();
  }

  // CHECK ALL SERVICES
  @Get('all')
  checkAll() {
    return this.healthService.checkAll();
  }
}
