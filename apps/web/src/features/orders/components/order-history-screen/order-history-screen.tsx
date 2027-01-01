'use client'

import { Heading } from '@swoosh/ui'
import { EmailNotice } from '@/features/account'
import { useSession } from '@/shared/session'
import { sectionHeading } from '@/shared/styles'
import { OrderHistoryContent } from '../order-history-content'
import styles from '../../styles/order-section.module.css'

export function OrderHistoryScreen() {
  const { user } = useSession()

  if (!user) return

  return (
    <div className={styles.section}>
      <Heading level={2} className={sectionHeading.sectionHeading}>
        Order history
      </Heading>
      {!user.emailConfirmedAt && (
        <EmailNotice text="Orders placed without signing in appear here after your email is confirmed." />
      )}
      <OrderHistoryContent />
    </div>
  )
}
