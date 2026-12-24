export const CREATE_REVIEW = `mutation ($input: CreateReviewInput!) {
  createReview(input: $input) { id rating text status createdAt }
}`

export const UPDATE_REVIEW = `mutation ($id: ID!, $input: ReviewInput!) {
  updateReview(id: $id, input: $input) { id rating text status }
}`

export const DELETE_REVIEW = `mutation ($id: ID!) {
  deleteReview(id: $id)
}`

export const MY_REVIEW = `query ($productId: ID!) {
  myReview(productId: $productId) {
    canReview
    review { rating text status }
  }
}`

export const REVIEW = { rating: 5, text: 'Light and comfortable' }

export const ADMIN_REVIEWS = `query ($input: AdminReviewsInput!) {
  adminReviews(input: $input) {
    total
    items { id status version authorName authorEmail product { name slug } }
  }
}`

const MODERATED = 'id status version'

export const PUBLISH_REVIEW = `mutation ($id: ID!, $input: ReviewVersionInput!) {
  publishReview(id: $id, input: $input) { ${MODERATED} }
}`

export const REJECT_REVIEW = `mutation ($id: ID!, $input: ReviewVersionInput!) {
  rejectReview(id: $id, input: $input) { ${MODERATED} }
}`

export const REVIEWS = `query ($input: ReviewsInput!) {
  reviews(input: $input) { total items { id rating text authorName createdAt } }
}`

export const CREATE_REVIEW_UPLOAD = `mutation ($input: ReviewUploadInput!) {
  createReviewUpload(input: $input) { id url }
}`

export const FINISH_REVIEW_UPLOAD = `mutation ($id: ID!) {
  finishReviewUpload(id: $id)
}`
