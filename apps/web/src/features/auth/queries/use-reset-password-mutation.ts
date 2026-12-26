import { useMutation } from '@apollo/client/react'
import { endSession, toApiFailure } from '@/shared/apollo'
import {
  ResetPasswordDocument,
  type ResetPasswordInput,
} from '@/shared/graphql/generated'

export function useResetPasswordMutation() {
  const [sendReset, { client }] = useMutation(ResetPasswordDocument)

  async function resetPassword(input: ResetPasswordInput) {
    try {
      await sendReset({ variables: { input } })
    } catch (error) {
      return toApiFailure(error)
    }

    void endSession(client)
  }

  return { resetPassword }
}
