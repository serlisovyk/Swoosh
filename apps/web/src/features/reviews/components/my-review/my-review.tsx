'use client'

import { Skeleton } from '@swoosh/ui'
import { useSession } from '@/shared/session'
import type { ProductIdProps } from '../../types'
import { BuyerReview } from './buyer-review'
import { GuestNote } from './guest-note'
import styles from './my-review.module.css'

export function MyReview({ productId }: ProductIdProps) {
  const { isLoading, isGuest, isLoggedIn } = useSession()

  if (isLoading) return <Skeleton className={styles.blank} />

  if (isGuest) return <GuestNote />

  if (!isLoggedIn) return

  return <BuyerReview productId={productId} />
}
