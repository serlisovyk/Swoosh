import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'
import { ValidationException } from '@/common/validation'
import type { Category } from '@/modules/categories'
import { PHOTO_STATE } from '@/modules/photos'
import type { StockChangeInput } from './products.input'
import {
  CATEGORY_MISSING_MESSAGE,
  MAX_DISCOUNT_PERCENT,
  MIN_DISCOUNT_PERCENT,
} from './products.constants'
import type {
  ColorOfProduct,
  ColorSizeRow,
  ColorToSave,
  PhotoOfProduct,
  Product,
  ProductRow,
  ProductSizeRows,
  SizeRow,
  SizeWithProduct,
  ReturnedStock,
} from './products.types'

export function findMainPhoto(
  photos: PhotoOfProduct[],
  productId: string,
): PhotoOfProduct | null {
  const mainPhoto = photos.find(
    (photo) =>
      photo.productId === productId && photo.state === PHOTO_STATE.READY,
  )

  return mainPhoto ?? null
}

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
  photos: PhotoOfProduct[],
): Product[] {
  const colorsByProductId = groupColors(colorSizes)

  const photosByProductId = Map.groupBy(photos, ({ productId }) => productId)

  const categoryById = new Map(
    categories.map((category) => [category.id, category]),
  )

  return rows.map((row) => {
    const category = categoryById.get(row.categoryId)

    if (!category) throw new Error(CATEGORY_MISSING_MESSAGE)

    const colors = colorsByProductId.get(row.id) ?? []

    const ownPhotos = photosByProductId.get(row.id) ?? []

    return { ...row, category, colors, photos: ownPhotos }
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

export function toSizesWithProducts(
  rows: ProductSizeRows[],
  photos: PhotoOfProduct[],
): SizeWithProduct[] {
  return rows.map(({ product, color, size }) => {
    const { name, slug, price, oldPrice, isWithdrawn } = product

    const photo = findMainPhoto(photos, product.id)

    return {
      id: size.id,
      size: size.size,
      stock: size.stock,
      color: color.name,
      name,
      slug,
      price,
      oldPrice,
      isWithdrawn,
      photo,
    }
  })
}

export function findLeftOutSizeIds(
  rows: ColorSizeRow[],
  colors: ColorToSave[],
): string[] {
  const sizesByColorId = new Map(colors.map(({ id, sizes }) => [id, sizes]))

  const leftOut = rows.filter(({ color, size }) => {
    const keptSizes = sizesByColorId.get(color.id) ?? []

    return !keptSizes.includes(size.size)
  })

  return leftOut.map(({ size }) => size.id)
}

export function toReturnedSizes(
  rows: SizeRow[],
  returned: ReturnedStock[],
): SizeRow[] {
  const quantityBySizeId = new Map(
    returned.map(({ sizeId, quantity }) => [sizeId, quantity]),
  )

  return rows.map((row) => ({
    ...row,
    stock: row.stock + (quantityBySizeId.get(row.id) ?? 0),
  }))
}

export function toChangedSizes(
  rows: SizeRow[],
  changes: StockChangeInput[],
): SizeRow[] {
  const rowById = new Map(rows.map((row) => [row.id, row]))

  const errors: FieldErrors = {}
  const changedRows: SizeRow[] = []

  for (const [index, { sizeId, change }] of changes.entries()) {
    const row = rowById.get(sizeId)

    if (!row) {
      errors[`changes.${index}.sizeId`] = FIELD_ERROR_CODE.INVALID
      continue
    }

    const stock = row.stock + change

    if (stock < 0) errors[`changes.${index}.change`] = FIELD_ERROR_CODE.INVALID

    changedRows.push({ ...row, stock })
  }

  if (Object.keys(errors).length > 0) throw new ValidationException(errors)

  return changedRows
}
