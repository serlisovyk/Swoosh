import { useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { getCaptchaContext } from '@/shared/forms'
import {
  RequestPasswordResetDocument,
  type RequestPasswordResetInput,
} from '@/shared/graphql/generated'

export function useRequestPasswordResetMutation() {
  const [sendRequest] = useMutation(RequestPasswordResetDocument)

  async function requestPasswordReset(
    input: RequestPasswordResetInput,
    captchaToken: string,
  ) {
    const context = getCaptchaContext(captchaToken)

    try {
      await sendRequest({ variables: { input }, context })
    } catch (error) {
      return toApiFailure(error)
    }
  }

  return { requestPasswordReset }
}
