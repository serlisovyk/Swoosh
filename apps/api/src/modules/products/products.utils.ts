import type { Category } from '@/modules/categories'
import {
  CATEGORY_MISSING_MESSAGE,
  MAX_DISCOUNT_PERCENT,
  MIN_DISCOUNT_PERCENT,
} from './products.constants'
import type {
  ColorOfProduct,
  ColorSizeRow,
  Product,
  ProductRow,
} from './products.types'

export function toDiscountPercent(
  price: number,
  oldPrice: number | null,
): number {
  if (oldPrice === null) return 0

  const percent = Math.round(((oldPrice - price) * 100) / oldPrice)

  return Math.min(Math.max(percent, MIN_DISCOUNT_PERCENT), MAX_DISCOUNT_PERCENT)
}

export function toProducts(
  rows: ProductRow[],
  colorSizes: ColorSizeRow[],
  categories: Category[],
): Product[] {
  const colorsByProductId = groupColors(colorSizes)

  const categoryById = new Map(
    categories.map((category) => [category.id, category]),
  )

  return rows.map((row) => {
    const category = categoryById.get(row.categoryId)

    if (!category) throw new Error(CATEGORY_MISSING_MESSAGE)

    const colors = colorsByProductId.get(row.id) ?? []

    return { ...row, category, colors }
  })
}

function groupColors(rows: ColorSizeRow[]): Map<string, ColorOfProduct[]> {
  const colorById = new Map<string, ColorOfProduct>()

  for (const { color, size } of rows) {
    const saved = colorById.get(color.id) ?? { ...color, sizes: [] }

    saved.sizes.push(size)

    colorById.set(color.id, saved)
  }

  return Map.groupBy(colorById.values(), ({ productId }) => productId)
}
