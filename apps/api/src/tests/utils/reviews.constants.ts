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
