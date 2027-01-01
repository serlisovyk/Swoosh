import type { EnvSchema } from './config.schema'
import type { LOG_LEVELS, NODE_ENV } from './config.constants'

export type NodeEnv = (typeof NODE_ENV)[keyof typeof NODE_ENV]

export type LogThreshold = (typeof LOG_LEVELS)[number]

export type StripeSettings = Pick<
  EnvSchema,
  'NODE_ENV' | 'STRIPE_SECRET_KEY' | 'STRIPE_WEBHOOK_SECRET'
>

export type TelegramSettings = Pick<
  EnvSchema,
  'TELEGRAM_BOT_TOKEN' | 'TELEGRAM_CHAT_ID'
>

export interface AppConfig {
  port: number
  isProduction: boolean
  webUrl: string
  adminUrl: string
  isDevelopment: boolean
  logLevel: LogThreshold
  trustedProxies: number
}

export interface DatabaseConfig {
  url: string
}

export interface ThrottlerConfig {
  webServerSecret?: string
}

export interface CaptchaConfig {
  secretKey: string
}

export interface ResendConfig {
  apiKey: string
  from: string
}

export interface EmailConfig {
  managerEmail: string
  resend: ResendConfig
}

export interface StorageConfig {
  endpoint?: string
  region: string
  bucket: string
  privateBucket: string
  accessKeyId: string
  secretAccessKey: string
  publicUrl: string
}

export interface PaymentsConfig {
  secretKey: string
  webhookSecret: string
  apiUrl?: string
}

export interface TelegramConfig {
  botToken: string
  chatId: string
}

export interface AppEnv {
  app: AppConfig
  database: DatabaseConfig
  throttler: ThrottlerConfig
  captcha: CaptchaConfig
  email: EmailConfig
  storage: StorageConfig
  payments?: PaymentsConfig
  telegram?: TelegramConfig
}
