'use client'

import { QuantityInput } from '@swoosh/ui'
import { useLineQuantity } from '../../../hooks'
import type { CartLineProps } from '../../../types'

export function LineQuantity({ line }: CartLineProps) {
  const { shownQuantity, chooseQuantity } = useLineQuantity(line)

  const { name, size, maxQuantity } = line

  return (
    <QuantityInput
      label={`Quantity of ${name}, size ${size}`}
      size="small"
      value={shownQuantity}
      max={maxQuantity}
      onValueChange={chooseQuantity}
    />
  )
}
