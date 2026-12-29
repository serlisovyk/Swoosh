import {
  and,
  asc,
  between,
  desc,
  eq,
  gt,
  isNotNull,
  isNull,
  sql,
  type SQL,
} from 'drizzle-orm'
import { productColors, products, productSizes } from './products.tables'
import type { AdminProductsInput } from './products-list.input'
import { isNamedLike, toNameSimilarity } from './products-search.utils'
import {
  ADMIN_PRODUCT_SORT,
  STOCK_LEVEL,
  type StockLevel,
} from './products.enums'
import { LOW_STOCK_MAX } from './products.constants'

export function toListFilter({
  search,
  categoryId,
  gender,
  stock,
  isWithdrawn,
  isDraft,
}: AdminProductsInput): SQL | undefined {
  const bySearch = search ? isNamedLike(search) : undefined
  const byCategory = categoryId
    ? eq(products.categoryId, categoryId)
    : undefined
  const byGender = gender ? eq(products.gender, gender) : undefined
  const byStock = stock ? isAtStockLevel(stock) : undefined

  const isWithdrawnChosen = typeof isWithdrawn === 'boolean'

  const byWithdrawal = isWithdrawnChosen
    ? eq(products.isWithdrawn, isWithdrawn)
    : undefined

  const isDraftChosen = typeof isDraft === 'boolean'

  const byDraft = isDraftChosen ? toDraftFilter(isDraft) : undefined

  return and(bySearch, byCategory, byGender, byStock, byWithdrawal, byDraft)
}

export function toListOrder({ sort, search }: AdminProductsInput): SQL[] {
  const newestFirst = [desc(products.createdAt), desc(products.id)]

  if (sort) {
    const name = sql`lower(${products.name})`
    const total = toTotalStock()

    const orderBySort = {
      [ADMIN_PRODUCT_SORT.NAME_ASC]: [asc(name), ...newestFirst],
      [ADMIN_PRODUCT_SORT.NAME_DESC]: [desc(name), ...newestFirst],
      [ADMIN_PRODUCT_SORT.PRICE_ASC]: [asc(products.price), ...newestFirst],
      [ADMIN_PRODUCT_SORT.PRICE_DESC]: [desc(products.price), ...newestFirst],
      [ADMIN_PRODUCT_SORT.STOCK_ASC]: [asc(total), ...newestFirst],
      [ADMIN_PRODUCT_SORT.STOCK_DESC]: [desc(total), ...newestFirst],
    }

    return orderBySort[sort]
  }

  if (!search) return newestFirst

  return [desc(toNameSimilarity(search)), ...newestFirst]
}

function toDraftFilter(isDraft: boolean): SQL {
  if (isDraft) return isNull(products.publishedAt)

  return isNotNull(products.publishedAt)
}

function isAtStockLevel(level: StockLevel): SQL {
  const total = toTotalStock()

  const conditionByLevel = {
    [STOCK_LEVEL.IN_STOCK]: gt(total, 0),
    [STOCK_LEVEL.LOW]: between(total, 1, LOW_STOCK_MAX),
    [STOCK_LEVEL.SOLD_OUT]: eq(total, 0),
  }

  return conditionByLevel[level]
}

function toTotalStock(): SQL {
  return sql`coalesce((select sum(${productSizes.stock}) from ${productColors} inner join ${productSizes} on ${productSizes.colorId} = ${productColors.id} where ${productColors.productId} = ${products.id}), 0)`
}
