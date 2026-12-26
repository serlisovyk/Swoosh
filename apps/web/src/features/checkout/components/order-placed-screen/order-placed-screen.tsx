import { Suspense } from 'react'
import { CheckoutSkeleton } from '../checkout-skeleton'
import { OrderPlacedContent } from '../order-placed-content'
import styles from './order-placed-screen.module.css'

export function OrderPlacedScreen() {
  return (
    <div className={styles.screen}>
      <Suspense fallback={<CheckoutSkeleton />}>
        <OrderPlacedContent />
      </Suspense>
    </div>
  )
}
