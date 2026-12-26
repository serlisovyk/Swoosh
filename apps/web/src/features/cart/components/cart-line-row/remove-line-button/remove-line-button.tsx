'use client'

import { IconButton } from '@swoosh/ui'
import { useRemoveCartItemMutation } from '../../../queries'
import type { CartLineProps } from '../../../types'
import styles from '../cart-line-row.module.css'

export function RemoveLineButton({ line }: CartLineProps) {
  const { removeLine } = useRemoveCartItemMutation()

  const { sizeId, name, size } = line

  return (
    <IconButton
      className={styles.remove}
      icon="trash"
      aria-label={`Remove ${name}, size ${size}`}
      onClick={() => void removeLine(sizeId)}
    />
  )
}
