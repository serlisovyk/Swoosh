import {
  ArgsType,
  Field,
  InputType,
  PartialType,
  PickType,
} from '@nestjs/graphql'
import { IsNotEmpty, Matches, MaxLength } from 'class-validator'
import { NAME_MAX_LENGTH, SLUG_MAX_LENGTH, SLUG_PATTERN } from '@swoosh/shared'
import { TextField } from '@/common/validation'

@InputType()
export class CategoryInput {
  @TextField(NAME_MAX_LENGTH, {
    description: 'The name of the category, unique in any case of letters',
  })
  name!: string

  @Field({
    description:
      'The part of the address that names the category, unique: small Latin letters, digits and single hyphens',
  })
  @IsNotEmpty()
  @Matches(SLUG_PATTERN)
  @MaxLength(SLUG_MAX_LENGTH)
  slug!: string
}

@InputType()
export class UpdateCategoryInput extends PartialType(CategoryInput, {
  skipNullProperties: false,
}) {}

@ArgsType()
export class CategorySlugArgs extends PickType(
  CategoryInput,
  ['slug'] as const,
  ArgsType,
) {}
