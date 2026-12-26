import type {
  ProductQuery,
  ReviewCardFragment,
} from '@/shared/graphql/generated'

export const JANE_REVIEW: ReviewCardFragment = {
  __typename: 'Review',
  id: 'jane',
  rating: 4,
  text: 'Light and soft.',
  authorName: 'Jane D.',
  createdAt: '2026-08-16T10:00:00.000Z',
  photos: [],
}

export const PRODUCT_RATING: ProductQuery['product']['rating'] = {
  __typename: 'ProductRating',
  average: 4.3,
  count: 7,
  breakdown: [
    { __typename: 'RatingCount', rating: 5, count: 4 },
    { __typename: 'RatingCount', rating: 4, count: 2 },
    { __typename: 'RatingCount', rating: 3, count: 0 },
    { __typename: 'RatingCount', rating: 2, count: 0 },
    { __typename: 'RatingCount', rating: 1, count: 1 },
  ],
}
