import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import type { ApiFailure } from '@/shared/apollo'
import { getSignInAddress, useSession } from '@/shared/session'
import { LINK_TOKEN_PARAMETER } from '../constants'
import type { ConfirmLink } from '../types'

export function useLinkConfirmation(onConfirm: ConfirmLink) {
  const { isLoading, isGuest } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [isDone, setIsDone] = useState(false)
  const [failure, setFailure] = useState<ApiFailure>()

  const token = searchParams.get(LINK_TOKEN_PARAMETER) ?? ''
  const isDeadLink = !token || Boolean(failure?.fields?.token)
  const isTaken = failure?.fields?.email === FIELD_ERROR_CODE.TAKEN
  const signInAddress = getSignInAddress(`${pathname}?${searchParams}`)

  async function confirmLink() {
    setFailure(undefined)

    const confirmFailure = await onConfirm(token)

    if (confirmFailure) {
      setFailure(confirmFailure)

      return
    }

    setIsDone(true)
    router.replace(pathname, { scroll: false })
  }

  return {
    isDone,
    isDeadLink,
    isTaken,
    isLoading,
    isGuest,
    signInAddress,
    failure,
    confirmLink,
  }
}
