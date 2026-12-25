import type { PhotoAnswer } from './photo-answers.types'

export interface ReviewPhotosAnswer {
  data: {
    reviews: { items: { photos: PhotoAnswer[] }[] }
    myReview: { review: { photos: PhotoAnswer[] } }
    adminReviews: { items: { photos: PhotoAnswer[] }[] }
  }
}
