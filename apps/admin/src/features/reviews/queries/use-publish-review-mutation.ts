import { useMutation } from '@apollo/client/react'
import {
  PublishReviewDocument,
  type PublishReviewMutationVariables,
} from '@/shared/graphql/generated'

export function usePublishReviewMutation() {
  const [sendPublish] = useMutation(PublishReviewDocument, {
    fetchPolicy: 'no-cache',
  })

  async function publishReview(variables: PublishReviewMutationVariables) {
    await sendPublish({ variables })
  }

  return { publishReview }
}
