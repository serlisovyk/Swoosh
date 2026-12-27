import { useMutation } from '@apollo/client/react'
import { useNavigate, useSearchParams } from 'react-router'
import { API_FAILURE_CODE, CAPTCHA_TOKEN_HEADER } from '@swoosh/shared'
import { toApiFailure } from '@/shared/apollo'
import {
  CurrentUserDocument,
  LoginDocument,
  type LoginInput,
} from '@/shared/graphql/generated'
import { readReturnAddress } from '@/shared/session'
import { WRONG_CREDENTIALS_MESSAGE } from '../constants'

export function useLoginMutation() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [sendLogin] = useMutation(LoginDocument, {
    update: (cache, { data }) => {
      if (!data) return

      cache.writeQuery({
        query: CurrentUserDocument,
        data: { me: data.login },
      })
    },
  })

  async function login(input: LoginInput, captchaToken: string) {
    const context = { headers: { [CAPTCHA_TOKEN_HEADER]: captchaToken } }

    try {
      await sendLogin({ variables: { input }, context })
    } catch (error) {
      const failure = toApiFailure(error)

      if (failure.code !== API_FAILURE_CODE.UNAUTHORIZED) return failure

      return { ...failure, message: WRONG_CREDENTIALS_MESSAGE }
    }

    await navigate(readReturnAddress(searchParams), { replace: true })
  }

  return { login }
}
