import { useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  RequestPasswordResetDocument,
  type RequestPasswordResetInput,
} from '@/shared/graphql/generated'

export function useRequestPasswordResetMutation() {
  const [sendRequest] = useMutation(RequestPasswordResetDocument)

  async function requestPasswordReset(input: RequestPasswordResetInput) {
    try {
      await sendRequest({ variables: { input } })
    } catch (error) {
      return toApiFailure(error)
    }
  }

  return { requestPasswordReset }
}
