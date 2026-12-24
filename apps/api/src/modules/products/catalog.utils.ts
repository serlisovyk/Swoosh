import { sql, type SQL } from 'drizzle-orm'
import { products } from './products.tables'
import { findMainPhoto, toProductRating } from './products.utils'
import { CATEGORY_MISSING_MESSAGE } from './products.constants'
import type { CatalogProduct, CatalogProductParts } from './catalog.types'
import type { ProductRow } from './products.types'

export function toCatalogProducts(
  rows: ProductRow[],
  parts: CatalogProductParts,
): CatalogProduct[] {
  const { colors, photos, idsInStock, categories, ratingCounts } = parts

  const colorsByProductId = Map.groupBy(colors, ({ productId }) => productId)

  const countsByProductId = Map.groupBy(
    ratingCounts,
    ({ productId }) => productId,
  )

  const categoryById = new Map(
    categories.map((category) => [category.id, category]),
  )

  return rows.map((row) => {
    const category = categoryById.get(row.categoryId)

    if (!category) throw new Error(CATEGORY_MISSING_MESSAGE)

    const colorsOfProduct = colorsByProductId.get(row.id) ?? []

    const photo = findMainPhoto(photos, row.id)

    const isInStock = idsInStock.includes(row.id)

    const rating = toProductRating(countsByProductId.get(row.id) ?? [])

    return {
      ...row,
      category,
      colors: colorsOfProduct,
      photo,
      isInStock,
      rating,
    }
  })
}

export function toNameSimilarity(search: string): SQL {
  return sql`word_similarity(${search}, ${products.name})`
}
