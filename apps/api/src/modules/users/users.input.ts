import { Transform } from 'class-transformer'
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator'
import {
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PHONE_PATTERN,
} from '@swoosh/shared'
import { normalizeEmail, trimText } from './users.utils'

export class NewUserInput {
  @Transform(({ value }) => normalizeEmail(value))
  @IsNotEmpty()
  @IsEmail()
  @MaxLength(EMAIL_MAX_LENGTH)
  email!: string

  @IsNotEmpty()
  @MinLength(PASSWORD_MIN_LENGTH)
  @MaxLength(PASSWORD_MAX_LENGTH)
  password!: string

  @Transform(({ value }) => trimText(value))
  @IsOptional()
  @IsNotEmpty()
  @MaxLength(NAME_MAX_LENGTH)
  name?: string

  @IsOptional()
  @Matches(PHONE_PATTERN)
  phone?: string
}
