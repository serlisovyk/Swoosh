import type { LogThreshold } from '@/common/config'
import type { REQUEST_LEVEL } from './logger.constants'

export type RequestLevel = (typeof REQUEST_LEVEL)[keyof typeof REQUEST_LEVEL]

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
