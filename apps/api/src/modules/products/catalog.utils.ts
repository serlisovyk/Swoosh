import { sql, type SQL } from 'drizzle-orm'
import type { Category } from '@/modules/categories'
import { products } from './products.tables'
import { CATEGORY_MISSING_MESSAGE } from './products.constants'
import type { CatalogProduct, ColorOfCatalogProduct } from './catalog.types'
import type { ProductRow } from './products.types'

export function toCatalogProducts(
  rows: ProductRow[],
  colors: ColorOfCatalogProduct[],
  idsInStock: string[],
  categories: Category[],
): CatalogProduct[] {
  const colorsByProductId = Map.groupBy(colors, ({ productId }) => productId)

  const categoryById = new Map(
    categories.map((category) => [category.id, category]),
  )

  return rows.map((row) => {
    const category = categoryById.get(row.categoryId)

    if (!category) throw new Error(CATEGORY_MISSING_MESSAGE)

    const colorsOfProduct = colorsByProductId.get(row.id) ?? []

    const isInStock = idsInStock.includes(row.id)

    return { ...row, category, colors: colorsOfProduct, isInStock }
  })
}

export function toNameSimilarity(search: string): SQL {
  return sql`word_similarity(${search}, ${products.name})`
}
