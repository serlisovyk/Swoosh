import type { Type } from '@nestjs/common'

export interface JobDefinition<T extends object = object> {
  name: string
  data?: Type<T>
  handle(data: T): Promise<void>
  cron?: string
}
