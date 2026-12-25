import {
  ArgsType,
  Field,
  InputType,
  Int,
  PartialType,
  PickType,
} from '@nestjs/graphql'
import {
  IsInt,
  IsNotEmpty,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator'
import {
  NAME_MAX_LENGTH,
  POSITION_MAX,
  SLUG_MAX_LENGTH,
  SLUG_PATTERN,
} from '@swoosh/shared'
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

  @Field(() => Int, {
    description: 'The place in the list of categories: the lower, the earlier',
  })
  @IsInt()
  @Min(0)
  @Max(POSITION_MAX)
  position!: number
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
