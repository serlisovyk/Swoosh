import type { ProductRow } from '../../types'

export function toTotalStock({ colors }: ProductRow): number {
  const sizes = colors.flatMap((color) => color.sizes)

  return sizes.reduce((total, { stock }) => total + stock, 0)
}
