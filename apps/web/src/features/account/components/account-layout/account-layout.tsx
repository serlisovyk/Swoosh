import Link from 'next/link'
import { Suspense, type PropsWithChildren } from 'react'
import { Breadcrumbs, Heading } from '@swoosh/ui'
import { HOME_LINK } from '@/shared/constants'
import { AccountGuard } from './account-guard'
import { AccountSkeleton } from './account-skeleton'
import styles from './account-layout.module.css'

export function AccountLayout({ children }: PropsWithChildren) {
  return (
    <div className={styles.layout}>
      <Breadcrumbs as={Link} links={[HOME_LINK]} current="Account" />
      <Heading level={1}>Account</Heading>
      <Suspense fallback={<AccountSkeleton />}>
        <AccountGuard>{children}</AccountGuard>
      </Suspense>
    </div>
  )
}
