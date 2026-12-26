import { useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  CreateContactRequestDocument,
  type ContactRequestInput,
} from '@/shared/graphql/generated'

export function useCreateContactRequestMutation() {
  const [sendRequest] = useMutation(CreateContactRequestDocument)

  async function createContactRequest(input: ContactRequestInput) {
    try {
      await sendRequest({ variables: { input } })
    } catch (error) {
      return toApiFailure(error)
    }
  }

  return { createContactRequest }
}
