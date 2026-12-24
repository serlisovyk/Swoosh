import type { User } from '@/modules/users'
import type { AdminReview, ReviewedProduct, ReviewRow } from './reviews.types'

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
