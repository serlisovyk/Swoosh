import { GENDER_LABELS, PRODUCT_STATE_LABELS } from '@swoosh/shared'
import type { CsvSeparator, CsvValue } from '@/shared/types'
import { toCsv } from '@/shared/utils'
import {
  CATEGORY_MISSING_MESSAGE,
  PRODUCTS_CSV_HEADINGS,
} from '../products.constants'
import type {
  ColorSizeRow,
  ProductRow,
  ProductsCsvData,
} from '../products.types'

export function toProductsCsv(
  { products, colorSizes, categories }: ProductsCsvData,
  separator: CsvSeparator,
): string {
  const sizesByProductId = Map.groupBy(
    colorSizes,
    ({ color }) => color.productId,
  )

  const categoryNameById = new Map(categories.map(({ id, name }) => [id, name]))

  const rows = products.flatMap((product) => {
    const categoryName = categoryNameById.get(product.categoryId)

    if (categoryName === undefined) throw new Error(CATEGORY_MISSING_MESSAGE)

    const sizes = sizesByProductId.get(product.id) ?? []

    return toCsvRows(product, categoryName, sizes)
  })

  return toCsv(PRODUCTS_CSV_HEADINGS, rows, separator)
}

function toCsvRows(
  product: ProductRow,
  categoryName: string,
  sizes: ColorSizeRow[],
): CsvValue[][] {
  const { name, slug, gender, price, oldPrice } = product
  const { material, country, releaseYear } = product

  const oldAmount = oldPrice === null ? null : { cents: oldPrice }

  const start = [
    name,
    slug,
    categoryName,
    GENDER_LABELS[gender],
    toStateLabel(product),
  ]

  const end = [{ cents: price }, oldAmount, material, country, releaseYear]

  if (sizes.length === 0) return [[...start, null, null, null, ...end]]

  return sizes.map(({ color, size }) => [
    ...start,
    color.name,
    size.size,
    size.stock,
    ...end,
  ])
}

function toStateLabel({ publishedAt, isWithdrawn }: ProductRow): string {
  if (!publishedAt) return PRODUCT_STATE_LABELS.DRAFT

  if (isWithdrawn) return PRODUCT_STATE_LABELS.WITHDRAWN

  return PRODUCT_STATE_LABELS.ON_SALE
}
