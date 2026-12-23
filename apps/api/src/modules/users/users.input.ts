import { Field, InputType, PickType } from '@nestjs/graphql'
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
import { trimText } from '@/shared/utils'
import { normalizeEmail } from './users.utils'
import { NAME_WITHOUT_LINK_PATTERN } from './users.constants'

@InputType()
export class NewUserInput {
  @Field()
  @Transform(({ value }) => normalizeEmail(value))
  @IsNotEmpty()
  @IsEmail()
  @MaxLength(EMAIL_MAX_LENGTH)
  email!: string

  @Field()
  @IsNotEmpty()
  @MinLength(PASSWORD_MIN_LENGTH)
  @MaxLength(PASSWORD_MAX_LENGTH)
  password!: string

  @Field(() => String, { nullable: true })
  @Transform(({ value }) => trimText(value))
  @IsOptional()
  @IsNotEmpty()
  @MaxLength(NAME_MAX_LENGTH)
  @Matches(NAME_WITHOUT_LINK_PATTERN)
  name?: string | null

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Matches(PHONE_PATTERN)
  phone?: string | null
}

@InputType()
export class ProfileInput extends PickType(NewUserInput, [
  'name',
  'phone',
] as const) {}
