export function formatProductCount(total: number) {
  const noun = total === 1 ? 'product' : 'products'

  return `${total} ${noun}`
}
