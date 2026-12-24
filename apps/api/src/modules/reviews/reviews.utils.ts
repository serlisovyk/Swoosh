import type { User } from '@/modules/users'
import { WHITESPACE_PATTERN } from './reviews.constants'
import type {
  AdminReview,
  Review,
  ReviewedProduct,
  ReviewRow,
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

export function toReview({
  id,
  rating,
  text,
  authorName,
  createdAt,
}: ReviewRow): Review {
  return { id, rating, text, authorName: toShortName(authorName), createdAt }
}

export function toAdminReviews(
  rows: ReviewRow[],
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
