import { useMutation } from '@apollo/client/react'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import {
  ChangePasswordDocument,
  type ChangePasswordInput,
} from '@/shared/graphql/generated'

export function useChangePasswordMutation() {
  const [sendPassword] = useMutation(ChangePasswordDocument)

  async function changePassword(input: ChangePasswordInput) {
    try {
      await sendPassword({ variables: { input } })
    } catch (error) {
      return toApiFailure(error)
    }

    toast.success(
      'Your password is changed. You are signed out on other devices.',
    )
  }

  return { changePassword }
}
