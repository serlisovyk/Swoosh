import type { Type } from '@nestjs/common'
import { Field, Int, ObjectType } from '@nestjs/graphql'
import type { PaginationInput } from './pagination.input'
import type { Page, PageWindow } from './pagination.types'

export function createPageType<Item>(itemType: Type<Item>): Type<Page<Item>> {
  @ObjectType({ isAbstract: true })
  class PageType implements Page<Item> {
    @Field(() => [itemType])
    items!: Item[]

    @Field(() => Int)
    total!: number
  }

  return PageType
}

export function toPageWindow({ page, pageSize }: PaginationInput): PageWindow {
  return { limit: pageSize, offset: (page - 1) * pageSize }
}
