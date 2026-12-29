import { useMutation } from '@apollo/client/react'
import {
  RejectReviewDocument,
  type RejectReviewMutationVariables,
} from '@/shared/graphql/generated'

export function useRejectReviewMutation() {
  const [sendReject] = useMutation(RejectReviewDocument, {
    fetchPolicy: 'no-cache',
  })

  async function rejectReview(variables: RejectReviewMutationVariables) {
    await sendReject({ variables })
  }

  return { rejectReview }
}
