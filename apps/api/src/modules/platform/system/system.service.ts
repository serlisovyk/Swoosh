import { setTimeout as delay } from 'node:timers/promises'
import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common'
import { API_VERSION } from '@/shared/constants'
import { SystemRepository } from './system.repository'
import type { SystemInfo } from './system.models'
import {
  DATABASE_CHECK_TIMEOUT_MS,
  DATABASE_UNAVAILABLE_MESSAGE,
} from './system.constants'
import type { Greeting } from './system.types'

@Injectable()
export class SystemService {
  private readonly logger = new Logger(SystemService.name)

  constructor(private readonly systemRepository: SystemRepository) {}

  getGreeting(): Greeting {
    return { message: 'Welcome to the Swoosh API', version: API_VERSION }
  }

  async checkHealth(): Promise<void> {
    const { isDatabaseAvailable } = await this.getSystemInfo()

    if (!isDatabaseAvailable) throw new ServiceUnavailableException()
  }

  async getSystemInfo(): Promise<SystemInfo> {
    const isDatabaseAvailable = await Promise.race([
      this.systemRepository.isDatabaseAvailable(),
      delay(DATABASE_CHECK_TIMEOUT_MS, false, { ref: false }),
    ])

    if (!isDatabaseAvailable) this.logger.warn(DATABASE_UNAVAILABLE_MESSAGE)

    return { version: API_VERSION, isDatabaseAvailable }
  }
}
