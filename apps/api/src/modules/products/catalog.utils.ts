import { sql, type SQL } from 'drizzle-orm'
import { products } from './products.tables'
import { CATEGORY_MISSING_MESSAGE, PHOTO_STATE } from './products.constants'
import type { CatalogProduct, CatalogProductParts } from './catalog.types'
import type { ProductRow } from './products.types'

export function toCatalogProducts(
  rows: ProductRow[],
  { colors, photos, idsInStock, categories }: CatalogProductParts,
): CatalogProduct[] {
  const colorsByProductId = Map.groupBy(colors, ({ productId }) => productId)

  const readyPhotos = photos.filter(({ state }) => state === PHOTO_STATE.READY)

  const photosByProductId = Map.groupBy(
    readyPhotos,
    ({ productId }) => productId,
  )

  const categoryById = new Map(
    categories.map((category) => [category.id, category]),
  )

  return rows.map((row) => {
    const category = categoryById.get(row.categoryId)

    if (!category) throw new Error(CATEGORY_MISSING_MESSAGE)

    const colorsOfProduct = colorsByProductId.get(row.id) ?? []

    const [photo = null] = photosByProductId.get(row.id) ?? []

    const isInStock = idsInStock.includes(row.id)

    return { ...row, category, colors: colorsOfProduct, photo, isInStock }
  })
}

export function toNameSimilarity(search: string): SQL {
  return sql`word_similarity(${search}, ${products.name})`
}
