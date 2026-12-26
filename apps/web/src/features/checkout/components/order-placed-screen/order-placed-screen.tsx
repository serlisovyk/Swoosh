import { Suspense } from 'react'
import { OrderSkeleton } from '@/features/orders'
import { OrderPlacedContent } from '../order-placed-content'
import styles from './order-placed-screen.module.css'

export function OrderPlacedScreen() {
  return (
    <div className={styles.screen}>
      <Suspense fallback={<OrderSkeleton />}>
        <OrderPlacedContent />
      </Suspense>
    </div>
  )
}
