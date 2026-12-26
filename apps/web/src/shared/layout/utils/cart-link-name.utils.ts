export function getCartLinkName(pairCount: number) {
  if (pairCount === 0) return 'Cart'

  if (pairCount === 1) return 'Cart, 1 pair'

  return `Cart, ${pairCount} pairs`
}
