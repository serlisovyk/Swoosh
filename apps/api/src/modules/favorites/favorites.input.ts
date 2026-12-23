import { Field, ID, InputType } from '@nestjs/graphql'
import { ArrayMaxSize, IsUUID } from 'class-validator'
import { FAVORITES_MAX } from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'

@InputType()
export class AddFavoritesInput {
  @Field(() => [ID])
  @ArrayMaxSize(FAVORITES_MAX)
  @IsUUID(undefined, { each: true })
  productIds!: string[]
}

@InputType()
export class FavoritesInput extends PaginationInput {}
