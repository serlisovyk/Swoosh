'use client'

import { Skeleton } from '@swoosh/ui'
import { ThankYouCard } from '@/shared/components'
import { useVisitFlag } from '@/shared/hooks'
import { useSession } from '@/shared/session'
import { CustomOrderForm } from './custom-order-form'
import styles from './custom-order-panel.module.css'

export function CustomOrderPanel() {
  const { isLoading } = useSession()

  const [isSent, setIsSent] = useVisitFlag()

  if (isSent) {
    return (
      <ThankYouCard text="A manager will get in touch with you by phone or email." />
    )
  }

  if (isLoading) {
    return (
      <section aria-label="Loading the form" aria-busy="true">
        <Skeleton className={styles.placeholder} />
      </section>
    )
  }

  return <CustomOrderForm onSent={() => setIsSent(true)} />
}
