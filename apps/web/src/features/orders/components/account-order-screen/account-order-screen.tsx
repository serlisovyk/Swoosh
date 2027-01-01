import { Suspense } from 'react'
import { Heading } from '@swoosh/ui'
import { sectionHeading } from '@/shared/styles'
import type { AccountOrderProps } from '../../types'
import { AccountOrderContent } from '../account-order-content'
import { OrderSkeleton } from '../order-skeleton'
import styles from '../../styles/order-section.module.css'

export function AccountOrderScreen({ params }: AccountOrderProps) {
  return (
    <div className={styles.section}>
      <Heading level={2} className={sectionHeading.sectionHeading}>
        Order history
      </Heading>
      <Suspense fallback={<OrderSkeleton />}>
        <AccountOrderContent params={params} />
      </Suspense>
    </div>
  )
}
