import type { Type } from '@nestjs/common'
import type { QueueOptions } from 'pg-boss'

export interface JobDefinition<T extends object = object> {
  name: string
  data?: Type<T>
  handle(data: T, jobId: string): Promise<void>
  cron?: string
  retry?: Pick<QueueOptions, 'retryLimit' | 'retryDelayMax'>
}
