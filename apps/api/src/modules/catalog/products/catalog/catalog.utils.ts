import { sql, type SQL } from 'drizzle-orm'
import { products } from '../products.tables'
import { findReadyPhotos, toProductRating } from '../products.utils'
import type { ProductGender } from '../products.enums'
import { CATEGORY_MISSING_MESSAGE } from '../products.constants'
import type { ProductRow } from '../products.types'
import type { CatalogProduct } from './catalog.models'
import {
  CARD_PHOTOS_MAX,
  GENDERS_BY_FILTER,
  OFFERED_GENDERS,
} from './catalog.constants'
import type { CatalogProductParts } from './catalog.types'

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

    const readyPhotos = findReadyPhotos(photos, row.id)

    const cardPhotos = readyPhotos.slice(0, CARD_PHOTOS_MAX)

    const isInStock = idsInStock.includes(row.id)

    const rating = toProductRating(countsByProductId.get(row.id) ?? [])

    return {
      ...row,
      category,
      colors: colorsOfProduct,
      photos: cardPhotos,
      isInStock,
      rating,
    }
  })
}

export function toOfferedGenders(onSale: ProductGender[]): ProductGender[] {
  return OFFERED_GENDERS.filter((offered) =>
    GENDERS_BY_FILTER[offered].some((gender) => onSale.includes(gender)),
  )
}

export function toNameSimilarity(search: string): SQL {
  return sql`word_similarity(${search}, ${products.name})`
}
