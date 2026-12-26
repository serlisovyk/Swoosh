import { useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  SubscribeToNewsletterDocument,
  type NewsletterSubscriptionInput,
} from '@/shared/graphql/generated'

export function useSubscribeToNewsletterMutation() {
  const [sendRequest] = useMutation(SubscribeToNewsletterDocument)

  async function subscribeToNewsletter(input: NewsletterSubscriptionInput) {
    try {
      await sendRequest({ variables: { input } })
    } catch (error) {
      return toApiFailure(error)
    }
  }

  return { subscribeToNewsletter }
}
