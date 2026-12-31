import { ROUTES } from '@/shared/config'
import { RecordNotFound } from '@/shared/record'

export function ProductNotFound() {
  return (
    <RecordNotFound
      heading="Product not found"
      href={ROUTES.PRODUCTS}
      linkLabel="Go to products"
    />
  )
}
