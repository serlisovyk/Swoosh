import { useMutation } from '@apollo/client/react'
import { API_FAILURE_CODE, toApiFailure } from '@/shared/apollo'
import { getCaptchaContext } from '@/shared/forms'
import {
  CurrentUserDocument,
  LoginDocument,
  type LoginInput,
} from '@/shared/graphql/generated'
import { WRONG_CREDENTIALS_MESSAGE } from '../constants'

export function useLoginMutation() {
  const [sendLogin] = useMutation(LoginDocument, {
    refetchQueries: [CurrentUserDocument],
    awaitRefetchQueries: true,
  })

  async function login(input: LoginInput, captchaToken: string) {
    const context = getCaptchaContext(captchaToken)

    try {
      await sendLogin({ variables: { input }, context })
    } catch (error) {
      const failure = toApiFailure(error)

      if (failure.code !== API_FAILURE_CODE.UNAUTHORIZED) return failure

      return { ...failure, message: WRONG_CREDENTIALS_MESSAGE }
    }
  }

  return { login }
}
