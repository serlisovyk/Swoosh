import type { User } from '@/modules/identity/users'
import type {
  AdminReview,
  GuestReview,
  Review,
  ReviewedProduct,
} from './reviews.models'
import { WHITESPACE_PATTERN } from './reviews.constants'
import type {
  PhotoOfReview,
  PublicPhotoOfReview,
  ReviewRow,
  ReviewWithPhotos,
} from './reviews.types'

export function toShortName(name: string | null): string | null {
  const words = name?.split(WHITESPACE_PATTERN).filter(Boolean) ?? []

  const [first] = words
  const last = words.length > 1 ? words.at(-1) : undefined

  if (!first) return null
  if (!last) return first

  const [initial = ''] = last

  return `${first} ${initial.toUpperCase()}.`
}

export function toOwnReviews(
  rows: ReviewRow[],
  photos: PhotoOfReview[],
): ReviewWithPhotos[] {
  return rows.map((row) => ({
    ...row,
    photos: photos.filter(({ reviewId }) => reviewId === row.id),
  }))
}

export function toReviews(
  rows: ReviewRow[],
  photos: PublicPhotoOfReview[],
): Review[] {
  return rows.map(({ id, rating, text, authorName, createdAt }) => ({
    id,
    rating,
    text,
    authorName: toShortName(authorName),
    photos: photos.filter(({ reviewId }) => reviewId === id),
    createdAt,
  }))
}

export function toAdminReviews(
  rows: ReviewWithPhotos[],
  authors: User[],
  products: ReviewedProduct[],
): AdminReview[] {
  const emailById = new Map(authors.map(({ id, email }) => [id, email]))
  const productById = new Map(products.map((product) => [product.id, product]))

  return rows.flatMap((row) => {
    const authorEmail = emailById.get(row.userId)
    const product = productById.get(row.productId)

    if (!authorEmail || !product) return []

    return { ...row, authorEmail, product }
  })
}

export function toGuestReviews(
  rows: ReviewRow[],
  publishedReviews: Review[],
  products: ReviewedProduct[],
): GuestReview[] {
  const publishedById = new Map(
    publishedReviews.map((review) => [review.id, review]),
  )
  const productById = new Map(products.map((product) => [product.id, product]))

  return rows.flatMap(
    ({ id, rating, status, createdAt, updatedAt, productId }) => {
      const product = productById.get(productId)
      const published = publishedById.get(id) ?? null

      if (!product) return []

      return {
        id,
        rating,
        status,
        createdAt,
        updatedAt,
        product,
        published,
      }
    },
  )
}
