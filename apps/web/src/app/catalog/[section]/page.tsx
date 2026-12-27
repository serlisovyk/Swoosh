import { CatalogScreen, getCatalogMetadata } from '@/features/catalog'
import type { RoutePageProps } from '@/shared/types'

export function generateMetadata({
  params,
  searchParams,
}: RoutePageProps<'CATALOG_SECTION'>) {
  return getCatalogMetadata({ params, searchParams })
}

export default function CatalogSectionPage({
  params,
  searchParams,
}: RoutePageProps<'CATALOG_SECTION'>) {
  return <CatalogScreen params={params} searchParams={searchParams} />
}
