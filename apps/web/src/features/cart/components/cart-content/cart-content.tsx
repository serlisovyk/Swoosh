'use client'

import { useCartQuery } from '../../queries'
import { CartLines } from '../cart-lines'
import { CartSkeleton } from '../cart-skeleton'
import { CartSummary } from '../cart-summary'
import { CartUnavailable } from '../cart-unavailable'
import { EmptyCart } from '../empty-cart'
import styles from './cart-content.module.css'

export function CartContent() {
  const { cart, errorMessage, retry } = useCartQuery()

  if (!cart && errorMessage) {
    return <CartUnavailable message={errorMessage} onRetry={retry} />
  }

  if (!cart) return <CartSkeleton />

  if (cart.items.length === 0) return <EmptyCart />

  return (
    <div className={styles.cart}>
      <CartLines lines={cart.items} />
      <CartSummary cart={cart} />
    </div>
  )
}
