import { useMutation } from '@apollo/client/react'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import {
  RequestEmailChangeDocument,
  type RequestEmailChangeInput,
} from '@/shared/graphql/generated'

export function useRequestEmailChangeMutation() {
  const [sendRequest] = useMutation(RequestEmailChangeDocument)

  async function requestEmailChange(input: RequestEmailChangeInput) {
    try {
      await sendRequest({ variables: { input } })
    } catch (error) {
      return toApiFailure(error)
    }

    toast.success(
      `We sent a link to ${input.email}. Follow it to confirm the new email.`,
    )
  }

  return { requestEmailChange }
}
