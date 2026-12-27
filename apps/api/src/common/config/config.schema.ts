import { Transform } from 'class-transformer'
import {
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  ValidateBy,
  ValidateIf,
} from 'class-validator'
import {
  isAnotherBucket,
  isStripeNeeded,
  isTelegramNeeded,
  toBaseUrl,
  toDatabaseUrl,
  toOptionalOrigin,
  toOrigin,
  toWholeNumber,
} from './env.utils'
import {
  LOG_LEVELS,
  MAX_PORT,
  MIN_PORT,
  NODE_ENV,
  PORT_MESSAGE,
  EMPTY_MESSAGE,
  STRIPE_SECRET_KEY_PATTERN,
  STRIPE_WEBHOOK_SECRET_PATTERN,
  URL_MESSAGE,
} from './config.constants'
import type { LogThreshold, NodeEnv } from './config.types'

export class EnvSchema {
  @IsIn(Object.values(NODE_ENV), {
    message: `must be one of: ${Object.values(NODE_ENV).join(', ')}`,
  })
  NODE_ENV!: NodeEnv

  @Transform(({ value }) => toWholeNumber(value))
  @IsInt({ message: PORT_MESSAGE })
  @Min(MIN_PORT, { message: PORT_MESSAGE })
  @Max(MAX_PORT, { message: PORT_MESSAGE })
  PORT!: number

  @Transform(({ value }) => toOrigin(value))
  @IsString({ message: URL_MESSAGE })
  WEB_URL!: string

  @Transform(({ value }) => toOrigin(value))
  @IsString({ message: URL_MESSAGE })
  ADMIN_URL!: string

  @Transform(({ value }) => toDatabaseUrl(value))
  @IsString({ message: 'must be a postgres or postgresql address' })
  DATABASE_URL!: string

  @IsIn(LOG_LEVELS, { message: `must be one of: ${LOG_LEVELS.join(', ')}` })
  LOG_LEVEL!: LogThreshold

  @Transform(({ value }) => toWholeNumber(value))
  @IsInt({ message: 'must be a whole number of proxies' })
  TRUST_PROXY: number = 0

  @IsNotEmpty({ message: EMPTY_MESSAGE })
  TURNSTILE_SECRET_KEY!: string

  @IsOptional()
  @IsNotEmpty({ message: EMPTY_MESSAGE })
  WEB_SERVER_SECRET?: string

  @IsEmail({}, { message: 'must be an email address' })
  MANAGER_EMAIL!: string

  @IsNotEmpty({ message: EMPTY_MESSAGE })
  RESEND_API_KEY!: string

  @IsNotEmpty({ message: EMPTY_MESSAGE })
  EMAIL_FROM!: string

  @Transform(({ value }) => toOptionalOrigin(value))
  @IsOptional()
  @IsNotEmpty({ message: URL_MESSAGE })
  S3_ENDPOINT?: string

  @IsNotEmpty({ message: EMPTY_MESSAGE })
  S3_REGION!: string

  @IsNotEmpty({ message: EMPTY_MESSAGE })
  S3_BUCKET!: string

  @IsNotEmpty({ message: EMPTY_MESSAGE })
  @ValidateBy(
    { name: 'isAnotherBucket', validator: { validate: isAnotherBucket } },
    { message: 'must be another bucket than S3_BUCKET' },
  )
  S3_PRIVATE_BUCKET!: string

  @IsNotEmpty({ message: EMPTY_MESSAGE })
  S3_ACCESS_KEY_ID!: string

  @IsNotEmpty({ message: EMPTY_MESSAGE })
  S3_SECRET_ACCESS_KEY!: string

  @Transform(({ value }) => toBaseUrl(value))
  @IsString({ message: URL_MESSAGE })
  S3_PUBLIC_URL!: string

  @ValidateIf(isStripeNeeded)
  @Matches(STRIPE_SECRET_KEY_PATTERN, {
    message: 'must be a secret or restricted key of the test mode of Stripe',
  })
  STRIPE_SECRET_KEY?: string

  @ValidateIf(isStripeNeeded)
  @Matches(STRIPE_WEBHOOK_SECRET_PATTERN, {
    message: 'must be the signing secret of a webhook, whsec_...',
  })
  STRIPE_WEBHOOK_SECRET?: string

  @Transform(({ value }) => toOptionalOrigin(value))
  @IsOptional()
  @IsNotEmpty({ message: URL_MESSAGE })
  STRIPE_API_URL?: string

  @ValidateIf(isTelegramNeeded)
  @IsNotEmpty({ message: EMPTY_MESSAGE })
  TELEGRAM_BOT_TOKEN?: string

  @ValidateIf(isTelegramNeeded)
  @IsNotEmpty({ message: EMPTY_MESSAGE })
  TELEGRAM_CHAT_ID?: string
}
