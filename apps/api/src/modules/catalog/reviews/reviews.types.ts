import type { reviewPhotos, reviews } from './reviews.tables'
import type { OwnReviewPhoto, ReviewPhoto } from './reviews.models'

export type NewReviewRow = typeof reviews.$inferInsert

export type ReviewRow = typeof reviews.$inferSelect

export type NewReviewPhotoRow = typeof reviewPhotos.$inferInsert

export type ReviewPhotoRow = typeof reviewPhotos.$inferSelect

export type ReviewChanges = Pick<ReviewRow, 'rating' | 'text' | 'authorName'>

export interface PublicPhotoOfReview extends ReviewPhoto {
  reviewId: string
}

export interface PhotoOfReview extends OwnReviewPhoto {
  reviewId: string
}

export interface ReviewWithPhotos extends ReviewRow {
  photos: PhotoOfReview[]
}
