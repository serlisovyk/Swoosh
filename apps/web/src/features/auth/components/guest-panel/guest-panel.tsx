import { Suspense, type PropsWithChildren } from 'react'
import { AuthSkeleton } from '../auth-skeleton'
import { GuestGuard } from './guest-guard'
import styles from './guest-panel.module.css'

export function GuestPanel({ children }: PropsWithChildren) {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <GuestGuard>
        <div className={styles.panel}>{children}</div>
      </GuestGuard>
    </Suspense>
  )
}
