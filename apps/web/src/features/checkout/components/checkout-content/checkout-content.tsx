'use client'

import { redirect, usePathname, useRouter } from 'next/navigation'
import { useLayoutEffect, useState } from 'react'
import { useCartQuery } from '@/features/cart'
import { LoadFailure } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import { useSession } from '@/shared/session'
import type { CheckoutContentProps } from '../../types'
import { CheckoutForm } from '../checkout-form'
import { CheckoutIntro } from '../checkout-intro'
import { CheckoutSkeleton } from '../checkout-skeleton'
import styles from './checkout-content.module.css'

export function CheckoutContent({ shops }: CheckoutContentProps) {
  const {
    user,
    isLoading: isSessionLoading,
    errorMessage: sessionMessage,
    retry: retrySession,
  } = useSession()

  const { cart, errorMessage: cartMessage, retry: retryCart } = useCartQuery()

  const router = useRouter()
  const pathname = usePathname()

  const [isPlaced, setIsPlaced] = useState(false)

  useLayoutEffect(() => () => setIsPlaced(false), [])

  function showPlacedOrder(requestId: string) {
    setIsPlaced(true)
    router.replace(ROUTES.ORDER_PLACED(requestId))
  }

  if (sessionMessage) {
    return <LoadFailure message={sessionMessage} onRetry={retrySession} />
  }

  if (!cart && cartMessage) {
    return <LoadFailure message={cartMessage} onRetry={retryCart} />
  }

  const isOpen = pathname === ROUTES.CHECKOUT
  const isEmpty = cart?.items.length === 0

  if (isOpen && isEmpty && !isPlaced) redirect(ROUTES.CART)

  if (!cart || isSessionLoading || isEmpty || isPlaced)
    return <CheckoutSkeleton />

  return (
    <div className={styles.checkout}>
      <CheckoutIntro />
      <CheckoutForm
        key={user?.id}
        shops={shops}
        cart={cart}
        user={user}
        onPlaced={showPlacedOrder}
      />
    </div>
  )
}
