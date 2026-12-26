'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, type PropsWithChildren } from 'react'
import { getSignInAddress, useSession } from '@/shared/session'
import { AccountSkeleton } from '../account-skeleton'
import { SessionUnavailable } from '../session-unavailable'

export function AccountGuard({ children }: PropsWithChildren) {
  const { isLoading, isGuest, errorMessage, retry } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const query = searchParams.toString()
  const address = query ? `${pathname}?${query}` : pathname
  const signInAddress = getSignInAddress(address)

  useEffect(() => {
    if (isGuest) router.replace(signInAddress)
  }, [isGuest, signInAddress, router])

  if (errorMessage) {
    return <SessionUnavailable message={errorMessage} onRetry={retry} />
  }

  if (isLoading || isGuest) return <AccountSkeleton />

  return children
}
