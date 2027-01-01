'use client'

import { LoadFailure } from '@swoosh/ui'
import { OrderSkeleton } from '@/features/orders'
import { useCheckout } from '../../hooks'
import type { CheckoutContentProps } from '../../types'
import { CheckoutForm } from '../checkout-form'
import { CheckoutIntro } from '../checkout-intro'
import styles from './checkout-content.module.css'

export function CheckoutContent({
  delivery: pageDelivery,
}: CheckoutContentProps) {
  const {
    user,
    cart,
    address,
    delivery,
    isWaiting,
    sessionMessage,
    retrySession,
    cartMessage,
    retryCart,
    showPlacedOrder,
  } = useCheckout(pageDelivery)

  if (sessionMessage) {
    return <LoadFailure message={sessionMessage} onRetry={retrySession} />
  }

  if (!cart && cartMessage) {
    return <LoadFailure message={cartMessage} onRetry={retryCart} />
  }

  if (!cart || isWaiting) return <OrderSkeleton />

  return (
    <div className={styles.checkout}>
      <CheckoutIntro />
      <CheckoutForm
        key={user?.id}
        delivery={delivery}
        cart={cart}
        user={user}
        address={address}
        onPlaced={showPlacedOrder}
      />
    </div>
  )
}
