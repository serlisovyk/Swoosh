import { useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { getCaptchaContext } from '@/shared/forms'
import {
  CurrentUserDocument,
  RegisterDocument,
  type NewUserInput,
} from '@/shared/graphql/generated'

export function useRegisterMutation() {
  const [sendRegister] = useMutation(RegisterDocument, {
    refetchQueries: [CurrentUserDocument],
    awaitRefetchQueries: true,
  })

  async function register(input: NewUserInput, captchaToken: string) {
    const context = getCaptchaContext(captchaToken)

    try {
      await sendRegister({ variables: { input }, context })
    } catch (error) {
      return toApiFailure(error)
    }
  }

  return { register }
}
