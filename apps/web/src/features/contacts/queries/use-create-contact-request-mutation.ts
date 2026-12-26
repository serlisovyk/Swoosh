import { useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { getCaptchaContext } from '@/shared/forms'
import {
  CreateContactRequestDocument,
  type ContactRequestInput,
} from '@/shared/graphql/generated'

export function useCreateContactRequestMutation() {
  const [sendRequest] = useMutation(CreateContactRequestDocument)

  async function createContactRequest(
    input: ContactRequestInput,
    captchaToken: string,
  ) {
    const context = getCaptchaContext(captchaToken)

    try {
      await sendRequest({ variables: { input }, context })
    } catch (error) {
      return toApiFailure(error)
    }
  }

  return { createContactRequest }
}
