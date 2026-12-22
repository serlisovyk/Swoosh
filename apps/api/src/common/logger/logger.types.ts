import type { LogThreshold } from '../config/index.js'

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
