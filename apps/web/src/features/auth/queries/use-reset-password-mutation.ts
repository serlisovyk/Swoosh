import { useMutation } from '@apollo/client/react'
import { endSession, toApiFailure } from '@/shared/apollo'
import { getCaptchaContext } from '@/shared/forms'
import {
  ResetPasswordDocument,
  type ResetPasswordInput,
} from '@/shared/graphql/generated'

export function useResetPasswordMutation() {
  const [sendReset, { client }] = useMutation(ResetPasswordDocument)

  async function resetPassword(
    input: ResetPasswordInput,
    captchaToken: string,
  ) {
    const context = getCaptchaContext(captchaToken)

    try {
      await sendReset({ variables: { input }, context })
    } catch (error) {
      return toApiFailure(error)
    }

    void endSession(client)
  }

  return { resetPassword }
}
