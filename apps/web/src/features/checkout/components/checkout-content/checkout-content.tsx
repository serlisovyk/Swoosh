'use client'

import { redirect, usePathname, useRouter } from 'next/navigation'
import { useMyAddressQuery } from '@/features/account'
import { useCartQuery } from '@/features/cart'
import { OrderSkeleton } from '@/features/orders'
import { LoadFailure } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import { useVisitFlag } from '@/shared/hooks'
import { useSession } from '@/shared/session'
import { useDeliveryQuery } from '../../queries'
import type { CheckoutContentProps } from '../../types'
import { CheckoutForm } from '../checkout-form'
import { CheckoutIntro } from '../checkout-intro'
import styles from './checkout-content.module.css'

export function CheckoutContent({
  delivery: pageDelivery,
}: CheckoutContentProps) {
  const {
    user,
    isLoggedIn,
    isLoading: isSessionLoading,
    errorMessage: sessionMessage,
    retry: retrySession,
  } = useSession()

  const { cart, errorMessage: cartMessage, retry: retryCart } = useCartQuery()

  const { address, isLoading: isAddressLoading } = useMyAddressQuery(isLoggedIn)

  const { delivery } = useDeliveryQuery(pageDelivery)

  const router = useRouter()
  const pathname = usePathname()

  const [isPlaced, setIsPlaced] = useVisitFlag()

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

  const isReading = isSessionLoading || isAddressLoading

  if (!cart || isReading || isEmpty || isPlaced) return <OrderSkeleton />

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
