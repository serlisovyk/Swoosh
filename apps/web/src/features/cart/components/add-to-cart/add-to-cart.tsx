'use client'

import { useState } from 'react'
import { CART_ITEM_QUANTITY_MAX } from '@swoosh/shared'
import { Button, QuantityInput } from '@swoosh/ui'
import { useAddToCartMutation, useCartQuery } from '../../queries'
import type { AddToCartProps } from '../../types'
import styles from './add-to-cart.module.css'

export function AddToCart({ size, onSizeMissing }: AddToCartProps) {
  const { cart } = useCartQuery()
  const { addToCart, isAdding } = useAddToCartMutation()

  const [quantity, setQuantity] = useState(1)

  const maxQuantity = Math.min(
    size?.stock ?? CART_ITEM_QUANTITY_MAX,
    CART_ITEM_QUANTITY_MAX,
  )
  const shownQuantity = Math.min(quantity, maxQuantity)
  const isInCart = cart?.items.some(({ sizeId }) => sizeId === size?.id)

  function handleAdd() {
    if (!size) {
      onSizeMissing()

      return
    }

    void addToCart({ sizeId: size.id, quantity: shownQuantity })
  }

  return (
    <>
      <QuantityInput
        label="Quantity"
        value={shownQuantity}
        max={maxQuantity}
        onValueChange={setQuantity}
      />
      <Button
        className={styles.button}
        icon={isInCart ? 'handbag-check' : 'handbag'}
        isLoading={isAdding}
        onClick={handleAdd}
      >
        Add to cart
      </Button>
    </>
  )
}
