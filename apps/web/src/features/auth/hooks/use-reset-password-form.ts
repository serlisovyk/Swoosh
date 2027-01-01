import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { ROUTES } from '@/shared/config'
import { useResetPasswordMutation } from '../queries'
import { LINK_TOKEN_PARAMETER } from '../constants'
import type { NewPasswordValues } from '../types'

export function useResetPasswordForm() {
  const { resetPassword } = useResetPasswordMutation()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [isChanged, setIsChanged] = useState(false)
  const [isRefused, setIsRefused] = useState(false)

  const token = searchParams.get(LINK_TOKEN_PARAMETER) ?? ''
  const isDeadLink = !token || isRefused

  async function changePassword(values: NewPasswordValues) {
    const { password } = values

    const failure = await resetPassword({ token, password })

    if (failure) {
      setIsRefused(Boolean(failure.fields?.token))

      return failure
    }

    setIsChanged(true)
    router.replace(ROUTES.RESET_PASSWORD, { scroll: false })
  }

  return { isChanged, isDeadLink, changePassword }
}
