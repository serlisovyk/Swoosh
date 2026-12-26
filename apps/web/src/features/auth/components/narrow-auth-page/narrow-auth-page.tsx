import { Suspense } from 'react'
import type { AuthPageProps } from '../../types'
import { AuthPage } from '../auth-page'
import { AuthSkeleton } from '../auth-skeleton'
import styles from './narrow-auth-page.module.css'

export function NarrowAuthPage({ title, children }: AuthPageProps) {
  return (
    <AuthPage title={title}>
      <div className={styles.panel}>
        <Suspense fallback={<AuthSkeleton />}>{children}</Suspense>
      </div>
    </AuthPage>
  )
}
