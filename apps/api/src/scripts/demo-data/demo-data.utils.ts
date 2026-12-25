import { createHash } from 'node:crypto'
import {
  CENTS_PER_DOLLAR,
  COLORS,
  NOT_IN_SLUG_PATTERN,
  PICTURE_ADDRESS_PATTERN,
  SIZES_BY_GENDER,
  SLUG_EDGE_PATTERN,
  STOCK_SPREAD,
  VIEW_TEXTS,
  WELL_STOCKED_EXTRA,
  WELL_STOCKED_SIZE,
} from './demo-data.constants'
import type { PhotoSeed, ProductSeed } from './demo-data.types'
import { CATEGORIES, PRODUCT_PHOTOS } from './data'

export function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(NOT_IN_SLUG_PATTERN, '-')
    .replace(SLUG_EDGE_PATTERN, '')
}

export function toProductFields(product: ProductSeed, categoryId: string) {
  const { name, description, gender, price, oldPrice } = product
  const { material, country, releaseYear, shape, variants } = product
  const sizes = SIZES_BY_GENDER[gender].slice(shape === 'high' ? 1 : 0)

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
    isHit: product.isHit ?? false,
    isNew: product.isNew ?? false,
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

  const stock = (colorIndex * 5 + sizeIndex * 4 + 1) % STOCK_SPREAD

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

export function toPhotoPath(picture: string): string | undefined {
  const end = picture.lastIndexOf('-')
  const paths = PRODUCT_PHOTOS[picture.slice(0, end)]

  return paths?.[Number(picture.slice(end + 1)) - 1]
}

export function toArticleText(paragraphs: string[], fileIds: string[]): string {
  return paragraphs
    .join('\n\n')
    .replace(PICTURE_ADDRESS_PATTERN, (_match, index) => {
      return `(${fileIds[Number(index)] ?? ''})`
    })
}

export function toAlt(picture: string): string {
  const found = CATEGORIES.flatMap(({ products }) =>
    products.flatMap((product) => toPhotos(product)),
  ).find((photo) => photo.picture === picture)

  if (!found) throw new Error(`No product has the photo ${picture}`)

  return found.alt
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
