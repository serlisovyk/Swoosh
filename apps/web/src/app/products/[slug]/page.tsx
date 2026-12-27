import { getProductMetadata, ProductScreen } from '@/features/product'
import type { RoutePageProps } from '@/shared/types'

export function generateMetadata({ params }: RoutePageProps<'PRODUCT'>) {
  return getProductMetadata(params)
}

export default function ProductPage({ params }: RoutePageProps<'PRODUCT'>) {
  return <ProductScreen params={params} />
}
