import { useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  CreateReviewDocument,
  MyReviewDocument,
  ReviewStatus,
  UpdateReviewDocument,
  type OwnReviewCardFragment,
  type ReviewInput,
} from '@/shared/graphql/generated'
import { useReloadReviews } from './use-reload-reviews'

export function useSendReviewMutation(productId: string) {
  const { reloadReviews } = useReloadReviews(productId)

  const [createReview] = useMutation(CreateReviewDocument, {
    update: (cache, { data }) => {
      if (!data) return

      const myReview = {
        __typename: 'MyReview' as const,
        canReview: false,
        review: data.createReview,
      }

      cache.writeQuery({
        query: MyReviewDocument,
        variables: { productId },
        data: { myReview },
      })
    },
  })

  const [updateReview] = useMutation(UpdateReviewDocument)

  async function sendReview(
    input: ReviewInput,
    review: OwnReviewCardFragment | undefined,
  ) {
    try {
      if (review) {
        await updateReview({ variables: { id: review.id, input } })
      } else {
        await createReview({ variables: { input: { productId, ...input } } })
      }
    } catch (error) {
      return toApiFailure(error)
    }

    if (review?.status === ReviewStatus.PUBLISHED) await reloadReviews()
  }

  return { sendReview }
}
