import { Controller, Get } from '@nestjs/common'
import { SkipThrottle } from '@nestjs/throttler'
import { Public } from '@/common/access'
import { SystemService } from './system.service'
import type { Greeting } from './system.types'

@Controller()
export class SystemController {
  constructor(private readonly systemService: SystemService) {}

  @Public()
  @SkipThrottle()
  @Get()
  greet(): Greeting {
    return this.systemService.getGreeting()
  }

  @Public()
  @SkipThrottle()
  @Get('health')
  async check(): Promise<void> {
    await this.systemService.checkHealth()
  }
}
