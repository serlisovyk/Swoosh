'use client'

import { Heading } from '@swoosh/ui'
import { EmailNotice } from '@/features/account'
import { useSession } from '@/shared/session'
import { OrderHistoryContent } from '../order-history-content'
import styles from '../../styles/order-section.module.css'
import headingStyles from '@/shared/styles/section-heading.module.css'

export function OrderHistoryScreen() {
  const { user } = useSession()

  if (!user) return

  return (
    <div className={styles.section}>
      <Heading level={2} className={headingStyles.sectionHeading}>
        Order history
      </Heading>
      {!user.emailConfirmedAt && (
        <EmailNotice text="Orders placed without signing in appear here after your email is confirmed." />
      )}
      <OrderHistoryContent />
    </div>
  )
}
