import { Heading } from '@swoosh/ui'
import { CartSums } from '@/features/cart'
import type { OrderSummaryProps } from '../../types'
import { OrderLines } from '../order-lines'
import styles from './order-summary.module.css'

export function OrderSummary({ cart }: OrderSummaryProps) {
  return (
    <>
      <Heading level={2} className={styles.heading}>
        Your order
      </Heading>
      <OrderLines lines={cart.items} />
      <CartSums cart={cart} />
    </>
  )
}
