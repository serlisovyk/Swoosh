import type { INestApplicationContext } from '@nestjs/common'
import { ConfigService, type Path, type PathValue } from '@nestjs/config'
import { plainToInstance } from 'class-transformer'
import { validateSync } from 'class-validator'
import { EnvSchema } from './config.schema'
import { NODE_ENV } from './config.constants'
import type {
  AppConfig,
  AppEnv,
  CaptchaConfig,
  DatabaseConfig,
  EmailConfig,
  PaymentsConfig,
  StorageConfig,
  TelegramConfig,
  ThrottlerConfig,
} from './config.types'

export function getConfigService(
  context: INestApplicationContext,
): ConfigService<AppEnv, true> {
  return context.get<ConfigService<AppEnv, true>>(ConfigService)
}

export function getEnv<P extends Path<AppEnv>>(
  configService: ConfigService<AppEnv, true>,
  key: P,
): PathValue<AppEnv, P> {
  return configService.get(key, { infer: true })
}

export function toAppConfig(env: EnvSchema): AppConfig {
  return {
    port: env.PORT,
    isProduction: env.NODE_ENV === NODE_ENV.PRODUCTION,
    webUrl: env.WEB_URL,
    adminUrl: env.ADMIN_URL,
    isDevelopment: env.NODE_ENV === NODE_ENV.DEVELOPMENT,
    logLevel: env.LOG_LEVEL,
    trustedProxies: env.TRUST_PROXY,
  }
}

export function toDatabaseConfig(env: EnvSchema): DatabaseConfig {
  return { url: env.DATABASE_URL }
}

export function toCaptchaConfig(env: EnvSchema): CaptchaConfig {
  return { secretKey: env.TURNSTILE_SECRET_KEY }
}

export function toThrottlerConfig(env: EnvSchema): ThrottlerConfig {
  return { webServerSecret: env.WEB_SERVER_SECRET }
}

export function toEmailConfig(env: EnvSchema): EmailConfig {
  const {
    MANAGER_EMAIL: managerEmail,
    RESEND_API_KEY: apiKey,
    EMAIL_FROM: from,
  } = env

  if (!apiKey) return { managerEmail }

  return { managerEmail, resend: { apiKey, from } }
}

export function toStorageConfig(env: EnvSchema): StorageConfig {
  return {
    endpoint: env.S3_ENDPOINT,
    region: env.S3_REGION,
    bucket: env.S3_BUCKET,
    privateBucket: env.S3_PRIVATE_BUCKET,
    accessKeyId: env.S3_ACCESS_KEY_ID,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    publicUrl: env.S3_PUBLIC_URL,
  }
}

export function toPaymentsConfig({
  STRIPE_SECRET_KEY: secretKey,
  STRIPE_WEBHOOK_SECRET: webhookSecret,
}: EnvSchema): PaymentsConfig | undefined {
  if (!secretKey || !webhookSecret) return

  return { secretKey, webhookSecret }
}

export function toTelegramConfig({
  TELEGRAM_BOT_TOKEN: botToken,
  TELEGRAM_CHAT_ID: chatId,
}: EnvSchema): TelegramConfig | undefined {
  if (!botToken || !chatId) return

  return { botToken, chatId }
}

export function validateEnv(source: Record<string, unknown>): AppEnv {
  const env = plainToInstance(EnvSchema, source)
  const errors = validateSync(env, { stopAtFirstError: true })

  if (errors.length > 0) {
    const issues = errors.map(({ property, constraints }) => {
      const [message] = Object.values(constraints ?? {})

      return `  - ${property}: ${message}`
    })

    throw new Error(`Invalid environment configuration:\n${issues.join('\n')}`)
  }

  return {
    app: toAppConfig(env),
    database: toDatabaseConfig(env),
    captcha: toCaptchaConfig(env),
    throttler: toThrottlerConfig(env),
    email: toEmailConfig(env),
    storage: toStorageConfig(env),
    payments: toPaymentsConfig(env),
    telegram: toTelegramConfig(env),
  }
}
