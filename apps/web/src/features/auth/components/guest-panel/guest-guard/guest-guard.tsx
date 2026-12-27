'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, type PropsWithChildren } from 'react'
import { LoadFailure } from '@/shared/components'
import { readReturnAddress, useSession } from '@/shared/session'
import { AuthSkeleton } from '../../auth-skeleton'
import styles from './guest-guard.module.css'

export function GuestGuard({ children }: PropsWithChildren) {
  const { isLoading, isLoggedIn, errorMessage, retry } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()

  const returnAddress = readReturnAddress(searchParams)

  useEffect(() => {
    if (isLoggedIn) router.replace(returnAddress)
  }, [isLoggedIn, returnAddress, router])

  if (isLoading || isLoggedIn) return <AuthSkeleton />

  return (
    <div className={styles.guard}>
      {errorMessage && <LoadFailure message={errorMessage} onRetry={retry} />}
      {children}
    </div>
  )
}
