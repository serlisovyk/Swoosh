import { and, between, eq, gt, sql, type SQL } from 'drizzle-orm'
import { productColors, products, productSizes } from './products.tables'
import type { AdminProductsInput } from './products.input'
import { isNamedLike } from './products-search.utils'
import { STOCK_LEVEL, type StockLevel } from './products.enums'
import { LOW_STOCK_MAX } from './products.constants'

export function toListFilter({
  search,
  categoryId,
  gender,
  stock,
  isWithdrawn,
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

  return and(bySearch, byCategory, byGender, byStock, byWithdrawal)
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
