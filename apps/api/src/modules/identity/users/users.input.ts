import { Field, ID, InputType, PickType } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsUUID,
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
  UNQUOTED_ASCII_PATTERN,
} from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { TextField } from '@/common/validation'
import { trimText } from '@/shared/utils'
import { AddressField } from './address-field.decorator'
import { normalizeEmail } from './users.utils'
import { NAME_WITHOUT_LINK_PATTERN, USER_ROLE } from './users.constants'
import type { UserRole } from './users.types'

@InputType()
export class NewUserInput {
  @Field()
  @Transform(({ value }) => normalizeEmail(value))
  @IsNotEmpty()
  @IsEmail()
  @Matches(UNQUOTED_ASCII_PATTERN)
  @MaxLength(EMAIL_MAX_LENGTH)
  email!: string

  @Field()
  @IsNotEmpty()
  @MinLength(PASSWORD_MIN_LENGTH)
  @MaxLength(PASSWORD_MAX_LENGTH)
  password!: string

  @TextField(NAME_MAX_LENGTH, { isOptional: true })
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

@InputType()
export class AddressInput {
  @AddressField({ isOptional: true })
  company?: string | null

  @AddressField({ isOptional: true })
  region?: string | null

  @AddressField({ isOptional: true })
  city?: string | null

  @AddressField({ isOptional: true })
  street?: string | null

  @AddressField({ isOptional: true })
  house?: string | null

  @AddressField({ isOptional: true })
  postalCode?: string | null
}

@InputType()
export class UsersInput extends PaginationInput {
  @Field(() => String, { nullable: true })
  @Transform(({ value }) => trimText(value))
  @IsOptional()
  @MaxLength(EMAIL_MAX_LENGTH)
  search?: string | null
}

@InputType()
export class ChangeUserRoleInput {
  @Field(() => ID)
  @IsUUID()
  userId!: string

  @Field(() => USER_ROLE)
  @IsEnum(USER_ROLE)
  role!: UserRole
}
