import { EmptyState } from '@/shared/components'

export function EmptyCart() {
  return (
    <EmptyState
      icon="handbag"
      title="Your cart is empty right now"
      headingLevel={2}
    >
      Before you check out, add some products to the cart. You will find plenty
      of interesting pairs on the <strong>Catalog</strong> page.
    </EmptyState>
  )
}
