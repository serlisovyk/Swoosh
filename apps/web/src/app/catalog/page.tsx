import { CatalogScreen, getCatalogMetadata } from '@/features/catalog'
import type { RoutePageProps } from '@/shared/types'

export function generateMetadata({ searchParams }: RoutePageProps<'CATALOG'>) {
  return getCatalogMetadata({ searchParams })
}

export default function CatalogPage({
  searchParams,
}: RoutePageProps<'CATALOG'>) {
  return <CatalogScreen searchParams={searchParams} />
}
