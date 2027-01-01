import { useMutation } from '@apollo/client/react'
import { DeleteNewsletterSubscriptionDocument } from '@/shared/graphql/generated'

export function useDeleteSubscriberMutation() {
  const [sendRemoval, { loading }] = useMutation(
    DeleteNewsletterSubscriptionDocument,
  )

  async function deleteSubscriber(id: string) {
    await sendRemoval({ variables: { id } })
  }

  return { deleteSubscriber, isDeleting: loading }
}
