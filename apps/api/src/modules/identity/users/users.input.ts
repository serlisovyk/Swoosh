import { Field, InputType, PickType } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import {
  ArrayMaxSize,
  ArrayUnique,
  IsEmail,
  IsEnum,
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
  UNQUOTED_ASCII_PATTERN,
} from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { TextField } from '@/common/validation'
import { trimText } from '@/shared/utils'
import { AddressField } from './address-field.decorator'
import { normalizeEmail } from './users.utils'
import { USER_ROLE, type UserRole } from './users.enums'
import { NAME_WITHOUT_LINK_PATTERN, ROLE_COUNT } from './users.constants'

@InputType()
export class NewUserInput {
  @Field({
    description: 'An email address, kept in lower case',
  })
  @Transform(({ value }) => normalizeEmail(value))
  @IsNotEmpty()
  @IsEmail()
  @Matches(UNQUOTED_ASCII_PATTERN)
  @MaxLength(EMAIL_MAX_LENGTH)
  email!: string

  @Field({
    description: 'The password to sign in with, 6 to 128 characters',
  })
  @IsNotEmpty()
  @MinLength(PASSWORD_MIN_LENGTH)
  @MaxLength(PASSWORD_MAX_LENGTH)
  password!: string

  @TextField(NAME_MAX_LENGTH, {
    isOptional: true,
    description: 'The name, up to 100 characters, without web addresses',
  })
  @Matches(NAME_WITHOUT_LINK_PATTERN)
  name?: string | null

  @Field(() => String, {
    nullable: true,
    description: 'The phone number: 1 to 20 digits and nothing else',
  })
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
  @AddressField({
    isOptional: true,
    description: 'The name of the company, up to 100 characters',
  })
  company?: string | null

  @AddressField({
    isOptional: true,
    description: 'The region, up to 100 characters',
  })
  region?: string | null

  @AddressField({
    isOptional: true,
    description: 'The city, up to 100 characters',
  })
  city?: string | null

  @AddressField({
    isOptional: true,
    description: 'The street, up to 100 characters',
  })
  street?: string | null

  @AddressField({
    isOptional: true,
    description: 'The number of the house, up to 100 characters',
  })
  house?: string | null

  @AddressField({
    isOptional: true,
    description: 'The postal code, up to 100 characters',
  })
  postalCode?: string | null
}

@InputType()
export class UsersInput extends PaginationInput {
  @Field(() => String, {
    nullable: true,
    description:
      'A part of a name or an email, in any case; all users without it',
  })
  @Transform(({ value }) => trimText(value))
  @IsOptional()
  @MaxLength(EMAIL_MAX_LENGTH)
  search?: string | null

  @Field(() => [USER_ROLE], {
    nullable: true,
    description:
      'Only accounts with one of these roles; all users without it or with an empty list',
  })
  @IsOptional()
  @ArrayMaxSize(ROLE_COUNT)
  @ArrayUnique()
  @IsEnum(USER_ROLE, { each: true })
  roles?: UserRole[] | null
}
