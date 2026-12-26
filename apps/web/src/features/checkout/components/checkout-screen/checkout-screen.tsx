import Link from 'next/link'
import { Suspense } from 'react'
import { Breadcrumbs, Heading } from '@swoosh/ui'
import { OrderSkeleton } from '@/features/orders'
import { HOME_LINK } from '@/shared/constants'
import { CheckoutDelivery } from '../checkout-delivery'
import styles from './checkout-screen.module.css'

export function CheckoutScreen() {
  const title = 'Checkout'

  return (
    <div className={styles.screen}>
      <Breadcrumbs as={Link} links={[HOME_LINK]} current={title} />
      <Heading level={1}>{title}</Heading>
      <Suspense fallback={<OrderSkeleton />}>
        <CheckoutDelivery />
      </Suspense>
    </div>
  )
}
