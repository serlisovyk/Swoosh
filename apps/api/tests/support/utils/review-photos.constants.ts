export const REVIEW_PHOTOS_JOB = 'sync-review-photo-sizes'

const SIZES = 'sizes { url width height }'

const OWN_PHOTOS = `photos { fileId state ${SIZES} }`

export const PUBLIC_REVIEW_PHOTOS = `query ($input: ReviewsInput!) {
  reviews(input: $input) { items { photos { ${SIZES} } } }
}`

export const MY_REVIEW_PHOTOS = `query ($productId: ID!) {
  myReview(productId: $productId) { review { ${OWN_PHOTOS} } }
}`

export const ADMIN_REVIEW_PHOTOS = `query ($input: AdminReviewsInput!) {
  adminReviews(input: $input) { items { ${OWN_PHOTOS} } }
}`
