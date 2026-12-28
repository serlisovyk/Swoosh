export const PAGE = { page: 1, pageSize: 20 }

export const GUEST_REVIEW_LIST = `query ($input: GuestReviewsInput!) {
  guestReviews(input: $input) {
    total
    items { id rating status }
  }
}`

export const OPEN_REVIEWS = `query ($input: ReviewsInput!) {
  reviews(input: $input) {
    items { text authorName photos { sizes { url width height } } }
  }
}`

export const PUBLISHED_REVIEW = {
  email: 'published@example.com',
  name: 'Jane Doe',
  rating: 5,
  text: 'Light and comfortable',
}

export const PENDING_REVIEW = {
  email: 'pending@example.com',
  name: 'John Smith',
  rating: 3,
  text: 'Waits for the check',
}

export const REJECTED_REVIEW = {
  email: 'rejected@example.com',
  name: 'Mary Major',
  rating: 1,
  text: 'Refused by the staff',
}

export const AUTHORS = [PUBLISHED_REVIEW, PENDING_REVIEW, REJECTED_REVIEW]
