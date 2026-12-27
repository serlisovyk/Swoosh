import { useMutation } from '@apollo/client/react'
import { toast } from '@swoosh/ui'
import { showFailure, toApiFailure } from '@/shared/apollo'
import {
  DeleteReviewDocument,
  MyReviewDocument,
  ReviewStatus,
  type OwnReviewCardFragment,
} from '@/shared/graphql/generated'
import { useReloadReviews } from './use-reload-reviews'

export function useDeleteReviewMutation(productId: string) {
  const { reloadReviews } = useReloadReviews(productId)

  const [sendDeletion, { loading }] = useMutation(DeleteReviewDocument, {
    refetchQueries: [MyReviewDocument],
    awaitRefetchQueries: true,
  })

  async function deleteReview({ id, status }: OwnReviewCardFragment) {
    try {
      await sendDeletion({ variables: { id } })
    } catch (error) {
      showFailure(toApiFailure(error))

      return
    }

    toast.success('Your review is deleted.')

    if (status === ReviewStatus.PUBLISHED) await reloadReviews()
  }

  return { deleteReview, isDeleting: loading }
}
