'use client'

import { useClearCartMutation } from '../../queries'
import styles from './clear-cart-button.module.css'

export function ClearCartButton() {
  const { clearCart } = useClearCartMutation()

  return (
    <button
      type="button"
      className={styles.clear}
      onClick={() => void clearCart()}
    >
      Clear cart
    </button>
  )
}
