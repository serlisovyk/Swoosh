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
  isResendNeeded,
  isStripeNeeded,
  toBaseUrl,
  toDatabaseUrl,
  toOptionalOrigin,
  toOrigin,
  toWholeNumber,
} from './env.utils'
import {
  DATABASE_URL_MESSAGE,
  EMAIL_ADDRESS_MESSAGE,
  LOG_LEVELS,
  LOG_LEVEL_MESSAGE,
  MAX_PORT,
  MIN_PORT,
  NODE_ENV,
  NODE_ENV_MESSAGE,
  PORT_MESSAGE,
  EMPTY_MESSAGE,
  STRIPE_SECRET_KEY_MESSAGE,
  STRIPE_SECRET_KEY_PATTERN,
  STRIPE_WEBHOOK_SECRET_MESSAGE,
  STRIPE_WEBHOOK_SECRET_PATTERN,
  TRUST_PROXY_MESSAGE,
  SAME_BUCKET_MESSAGE,
  URL_MESSAGE,
} from './config.constants'
import type { LogThreshold, NodeEnv } from './config.types'

export class EnvSchema {
  @IsIn(Object.values(NODE_ENV), { message: NODE_ENV_MESSAGE })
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
  @IsString({ message: DATABASE_URL_MESSAGE })
  DATABASE_URL!: string

  @IsIn(LOG_LEVELS, { message: LOG_LEVEL_MESSAGE })
  LOG_LEVEL!: LogThreshold

  @Transform(({ value }) => toWholeNumber(value))
  @IsInt({ message: TRUST_PROXY_MESSAGE })
  TRUST_PROXY: number = 0

  @IsNotEmpty({ message: EMPTY_MESSAGE })
  TURNSTILE_SECRET_KEY!: string

  @IsOptional()
  @IsNotEmpty({ message: EMPTY_MESSAGE })
  WEB_SERVER_SECRET?: string

  @IsEmail({}, { message: EMAIL_ADDRESS_MESSAGE })
  MANAGER_EMAIL!: string

  @ValidateIf(isResendNeeded)
  @IsNotEmpty({ message: EMPTY_MESSAGE })
  RESEND_API_KEY?: string

  @ValidateIf(isResendNeeded)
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
    { message: SAME_BUCKET_MESSAGE },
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
  @Matches(STRIPE_SECRET_KEY_PATTERN, { message: STRIPE_SECRET_KEY_MESSAGE })
  STRIPE_SECRET_KEY?: string

  @ValidateIf(isStripeNeeded)
  @Matches(STRIPE_WEBHOOK_SECRET_PATTERN, {
    message: STRIPE_WEBHOOK_SECRET_MESSAGE,
  })
  STRIPE_WEBHOOK_SECRET?: string
}
