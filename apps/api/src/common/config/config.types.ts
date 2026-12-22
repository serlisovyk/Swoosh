import type { NODE_ENV } from './config.constants.js'

export type NodeEnv = (typeof NODE_ENV)[keyof typeof NODE_ENV]

export interface AppConfig {
  port: number
  isProduction: boolean
  webUrl: string
  adminUrl: string
}

export interface DatabaseConfig {
  url: string
}

export interface AppEnv {
  app: AppConfig
  database: DatabaseConfig
}
