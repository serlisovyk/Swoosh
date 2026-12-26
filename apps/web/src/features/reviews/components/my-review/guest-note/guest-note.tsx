'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { getSignInAddress } from '@/shared/session'
import styles from './guest-note.module.css'

export function GuestNote() {
  const pathname = usePathname()

  const signInAddress = getSignInAddress(pathname)

  return (
    <p className={styles.note}>
      You need an account to write a review.{' '}
      <Link href={signInAddress} className={styles.link}>
        Sign in
      </Link>
    </p>
  )
}
