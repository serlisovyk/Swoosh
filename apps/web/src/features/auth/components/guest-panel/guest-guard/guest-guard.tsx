'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, type PropsWithChildren } from 'react'
import { readReturnAddress, useSession } from '@/shared/session'
import { AuthSkeleton } from '../../auth-skeleton'

export function GuestGuard({ children }: PropsWithChildren) {
  const { isLoading, isLoggedIn } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()

  const returnAddress = readReturnAddress(searchParams)

  useEffect(() => {
    if (isLoggedIn) router.replace(returnAddress)
  }, [isLoggedIn, returnAddress, router])

  if (isLoading || isLoggedIn) return <AuthSkeleton />

  return children
}
