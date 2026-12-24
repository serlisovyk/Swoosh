import { Controller, Get } from '@nestjs/common'
import { SkipThrottle } from '@nestjs/throttler'
import { Public } from '@/common/access'
import { SystemService } from './system.service'

@Controller('health')
export class SystemController {
  constructor(private readonly systemService: SystemService) {}

  @Public()
  @SkipThrottle()
  @Get()
  async check(): Promise<void> {
    await this.systemService.checkHealth()
  }
}
