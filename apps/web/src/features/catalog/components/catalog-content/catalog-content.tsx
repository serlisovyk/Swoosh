import { notFound } from 'next/navigation'
import { getCategories } from '@/features/categories'
import { getProductFilters, getProducts } from '../../api'
import {
  findCatalogSection,
  hasFilters,
  readCatalogAddress,
  toFilterOptions,
  toProductsInput,
} from '../../utils'
import type { CatalogContentProps } from '../../types'
import { CatalogFiltersProvider } from '../catalog-filters-provider'
import { CatalogHeading } from '../catalog-heading'
import { CatalogResults } from '../catalog-results'
import { CatalogUpdating } from '../catalog-updating'
import { ChosenFilters } from '../chosen-filters'
import { FilterBar } from '../filter-bar'
import { FilterPanel } from '../filter-panel'
import { SearchNothingFound } from '../search-nothing-found'

export async function CatalogContent({
  params,
  searchParams,
}: CatalogContentProps) {
  const route = await params

  const section = findCatalogSection(route?.section)

  if (!section) notFound()

  const query = await searchParams

  const address = readCatalogAddress(section, query)

  const [categories, filters] = await Promise.all([
    getCategories(),
    getProductFilters(),
  ])
  const category = categories?.find(({ slug }) => slug === address.category)

  const input = toProductsInput(address, category?.id)

  let products

  if (categories) products = await getProducts(input)

  const shownAddress = { ...address, category: category?.slug }
  const options = filters && toFilterOptions(filters, shownAddress, category)

  const isSearchAlone = address.search && !hasFilters(shownAddress)
  const isNothingFound = isSearchAlone && products?.total === 0

  if (isNothingFound) {
    return (
      <>
        <CatalogHeading
          address={shownAddress}
          category={category}
          total={undefined}
        />
        <SearchNothingFound />
      </>
    )
  }

  return (
    <>
      <CatalogHeading
        address={shownAddress}
        category={category}
        total={products?.total}
      />
      <CatalogFiltersProvider address={shownAddress}>
        {options && <FilterBar options={options} />}
        {options && <FilterPanel options={options} total={products?.total} />}
        {categories && <ChosenFilters categories={categories} />}
        <CatalogUpdating>
          <CatalogResults address={shownAddress} products={products} />
        </CatalogUpdating>
      </CatalogFiltersProvider>
    </>
  )
}
