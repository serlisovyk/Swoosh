import { Suspense } from 'react'
import { EmailedOrderContent } from '../emailed-order-content'
import { OrderSkeleton } from '../order-skeleton'
import styles from './emailed-order-screen.module.css'

export function EmailedOrderScreen() {
  return (
    <div className={styles.screen}>
      <Suspense fallback={<OrderSkeleton />}>
        <EmailedOrderContent />
      </Suspense>
    </div>
  )
}
