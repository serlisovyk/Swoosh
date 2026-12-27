import { Field, InputType, Int } from '@nestjs/graphql'
import { IsInt, Max, Min } from 'class-validator'
import { PAGE_NUMBER_MAX } from '@swoosh/shared'
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from './pagination.constants'

@InputType({ isAbstract: true })
export class PaginationInput {
  @Field(() => Int, {
    defaultValue: 1,
    description: 'The number of the page, from 1',
  })
  @IsInt()
  @Min(1)
  @Max(PAGE_NUMBER_MAX)
  page!: number

  @Field(() => Int, {
    defaultValue: DEFAULT_PAGE_SIZE,
    description: 'How many items a page holds',
  })
  @IsInt()
  @Min(1)
  @Max(MAX_PAGE_SIZE)
  pageSize!: number
}
