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
  @TextField(NAME_MAX_LENGTH)
  name!: string

  @Field()
  @IsNotEmpty()
  @Matches(SLUG_PATTERN)
  @MaxLength(SLUG_MAX_LENGTH)
  slug!: string

  @Field(() => Int)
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
