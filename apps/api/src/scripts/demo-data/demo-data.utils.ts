import { createHash } from 'node:crypto'
import { toSlug } from '@swoosh/shared'
import {
  CENTS_PER_DOLLAR,
  COLOR_STOCK_STEP,
  COLORS,
  PICTURE_ADDRESS_PATTERN,
  SIZE_STOCK_STEP,
  SIZES_BY_GENDER,
  STOCK_SPREAD,
  VIEW_TEXTS,
  WELL_STOCKED_EXTRA,
  WELL_STOCKED_SIZE,
} from './demo-data.constants'
import type { CategorySeed, PhotoSeed, ProductSeed } from './demo-data.types'

export function toProductFields(product: ProductSeed, categoryId: string) {
  const { name, description, gender, price, oldPrice } = product
  const { material, country, releaseYear, shape, variants } = product
  const { isHit = false, isNew = false } = product

  const skippedSizes = shape === 'high' ? 1 : 0
  const sizes = SIZES_BY_GENDER[gender].slice(skippedSizes)

  return {
    name,
    slug: toSlug(name),
    description,
    price: price * CENTS_PER_DOLLAR,
    oldPrice: oldPrice ? oldPrice * CENTS_PER_DOLLAR : null,
    material: material ?? null,
    gender,
    country: country ?? null,
    releaseYear: releaseYear ?? null,
    categoryId,
    isHit,
    isNew,
    colors: variants.map(({ color }, index) => ({
      ...COLORS[color],
      sizes: sizes.slice(0, sizes.length - index),
    })),
  }
}

export function toStock(
  { isSoldOut, variants }: ProductSeed,
  colorIndex: number,
  sizeIndex: number,
): number {
  if (isSoldOut || variants[colorIndex]?.isSoldOut) return 0

  const step = colorIndex * COLOR_STOCK_STEP + sizeIndex * SIZE_STOCK_STEP
  const stock = (step + 1) % STOCK_SPREAD

  if (sizeIndex !== WELL_STOCKED_SIZE) return stock

  return stock + WELL_STOCKED_EXTRA
}

export function toPhotos({ name, variants }: ProductSeed): PhotoSeed[] {
  const slug = toSlug(name)

  return variants
    .flatMap(({ look, views }) =>
      views.map((view) => `${look}, ${VIEW_TEXTS[view]}`),
    )
    .map((alt, index) => ({ picture: `${slug}-${index + 1}`, alt }))
}

export function toArticleText(paragraphs: string[], fileIds: string[]): string {
  return paragraphs
    .join('\n\n')
    .replace(PICTURE_ADDRESS_PATTERN, (_match, index) => {
      return `(${fileIds[Number(index)] ?? ''})`
    })
}

export function toAlt(categories: CategorySeed[], picture: string): string {
  const photoOfPicture = categories
    .flatMap(({ products }) => products.flatMap((product) => toPhotos(product)))
    .find((photo) => photo.picture === picture)

  if (!photoOfPicture) throw new Error(`No product has the photo ${picture}`)

  return photoOfPicture.alt
}

export function toRequestId(parts: string[]): string {
  const hex = createHash('sha256').update(parts.join(':')).digest('hex')

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `4${hex.slice(13, 16)}`,
    `8${hex.slice(17, 20)}`,
    hex.slice(20, 32),
  ].join('-')
}
