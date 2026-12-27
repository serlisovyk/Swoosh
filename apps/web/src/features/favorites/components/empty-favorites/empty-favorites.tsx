import { EmptyState } from '@/shared/components'

export function EmptyFavorites() {
  return (
    <EmptyState icon="heart" title="Your wish list is empty" headingLevel={2}>
      There are no products in your wish list yet. You will find plenty of
      interesting pairs on the <strong>Catalog</strong> page.
    </EmptyState>
  )
}
