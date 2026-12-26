import type { CartLine } from '../../types'

export function countPairs(lines: CartLine[]) {
  return lines.reduce((count, { quantity }) => count + quantity, 0)
}
