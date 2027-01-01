import { redirect, usePathname, useRouter } from 'next/navigation'
import { useMyAddressQuery } from '@/features/account'
import { useCartQuery } from '@/features/cart'
import { ROUTES } from '@/shared/config'
import { useVisitFlag } from '@/shared/hooks'
import { useSession } from '@/shared/session'
import { useDeliveryQuery } from '../queries'
import type { Delivery } from '../types'

export function useCheckout(pageDelivery: Delivery) {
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

  const isOpen = pathname === ROUTES.CHECKOUT
  const isEmpty = cart?.items.length === 0

  const isLeft = isOpen && isEmpty && !isPlaced

  if (isLeft && !sessionMessage) redirect(ROUTES.CART)

  const isReading = isSessionLoading || isAddressLoading
  const isWaiting = isReading || isEmpty || isPlaced

  function showPlacedOrder(requestId: string) {
    setIsPlaced(true)
    router.replace(ROUTES.ORDER_PLACED(requestId))
  }

  return {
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
  }
}
