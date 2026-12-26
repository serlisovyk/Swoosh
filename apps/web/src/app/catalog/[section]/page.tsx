import { CatalogScreen } from '@/features/catalog'
import type { RoutePageProps } from '@/shared/types'

export default function CatalogSectionPage({
  params,
  searchParams,
}: RoutePageProps<'CATALOG_SECTION'>) {
  return <CatalogScreen params={params} searchParams={searchParams} />
}
