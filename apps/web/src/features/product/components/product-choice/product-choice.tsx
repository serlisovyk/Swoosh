'use client'

import { useProductChoice } from '../../hooks'
import { hasStock } from '../../utils'
import type { ProductChoiceProps } from '../../types'
import { ColorChoice } from './color-choice'
import { SizeChoice } from './size-choice'
import styles from './product-choice.module.css'

export function ProductChoice({ colors }: ProductChoiceProps) {
  const { color, size, chooseColor, chooseSize } = useProductChoice(colors)

  const isInStock = hasStock(colors)

  return (
    <>
      <ColorChoice colors={colors} chosenColor={color} onChoose={chooseColor} />
      {isInStock && color && (
        <SizeChoice
          sizes={color.sizes}
          chosenSize={size}
          onChoose={chooseSize}
        />
      )}
      {!isInStock && <p className={styles.soldOut}>Sold out</p>}
    </>
  )
}
