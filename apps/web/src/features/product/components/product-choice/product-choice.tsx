'use client'

import { AddToCart } from '@/features/cart'
import { useOpen } from '@/shared/hooks'
import { useProductChoice } from '../../hooks'
import { hasStock } from '../../utils'
import type { ProductChoiceProps, ProductSize } from '../../types'
import { ColorChoice } from './color-choice'
import { SizeChoice } from './size-choice'
import styles from './product-choice.module.css'

export function ProductChoice({ colors, children }: ProductChoiceProps) {
  const { color, size, chooseColor, chooseSize } = useProductChoice(colors)
  const {
    isOpen: isSizeAsked,
    open: askForSize,
    close: stopAskingForSize,
  } = useOpen()

  const isInStock = hasStock(colors)

  function handleSizeChoose(nextSize: ProductSize) {
    chooseSize(nextSize)
    stopAskingForSize()
  }

  return (
    <>
      <ColorChoice colors={colors} chosenColor={color} onChoose={chooseColor} />
      {isInStock && color && (
        <SizeChoice
          sizes={color.sizes}
          chosenSize={size}
          isSizeMissing={isSizeAsked}
          onChoose={handleSizeChoose}
        />
      )}
      {!isInStock && <p className={styles.soldOut}>Sold out</p>}
      <div className={styles.purchase}>
        {children}
        {isInStock && <AddToCart size={size} onSizeMissing={askForSize} />}
      </div>
    </>
  )
}
