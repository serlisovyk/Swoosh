import type { LogThreshold } from '@/common/config'

export interface LoggerOptions {
  level: LogThreshold
  isDevelopment: boolean
}

export interface RequestEntry {
  method: string | undefined
  path: string
  statusCode?: number
  durationMs: number
}
