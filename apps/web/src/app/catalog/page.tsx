import { CatalogScreen } from '@/features/catalog'
import type { RoutePageProps } from '@/shared/types'

export default function CatalogPage({
  searchParams,
}: RoutePageProps<'CATALOG'>) {
  return <CatalogScreen searchParams={searchParams} />
}
