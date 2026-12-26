import { ProductScreen } from '@/features/product'
import type { RoutePageProps } from '@/shared/types'

export default function ProductPage({ params }: RoutePageProps<'PRODUCT'>) {
  return <ProductScreen params={params} />
}
