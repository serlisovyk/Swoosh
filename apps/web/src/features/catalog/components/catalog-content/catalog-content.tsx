import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs, Heading } from '@swoosh/ui'
import { getCategories } from '@/features/categories'
import { HOME_LINK } from '@/shared/constants'
import { getProductFilters, getProducts } from '../../api'
import {
  findCatalogSection,
  formatProductCount,
  readCatalogAddress,
  toFilterOptions,
  toProductsInput,
} from '../../utils'
import type { CatalogContentProps } from '../../types'
import { CatalogFiltersProvider } from '../catalog-filters-provider'
import { CatalogResults } from '../catalog-results'
import { CatalogUpdating } from '../catalog-updating'
import { ChosenFilters } from '../chosen-filters'
import { FilterBar } from '../filter-bar'
import { FilterPanel } from '../filter-panel'
import styles from './catalog-content.module.css'

export async function CatalogContent({
  params,
  searchParams,
}: CatalogContentProps) {
  const route = await params

  const section = findCatalogSection(route?.section)

  if (!section) notFound()

  const address = readCatalogAddress(section, await searchParams)

  const [categories, filters] = await Promise.all([
    getCategories(),
    getProductFilters(),
  ])
  const category = categories?.find(({ slug }) => slug === address.category)

  const input = toProductsInput(address, category?.id)

  const products = categories && (await getProducts(input))

  const shownAddress = { ...address, category: category?.slug }
  const options = filters && toFilterOptions(filters, shownAddress, category)

  const title = category?.name ?? section.title
  const sectionLink = { label: section.title, href: section.path }
  const links = category ? [HOME_LINK, sectionLink] : [HOME_LINK]

  return (
    <>
      <Breadcrumbs as={Link} links={links} current={title} />
      <div className={styles.title}>
        <Heading level={1}>{title}</Heading>
        {products && (
          <span className={styles.count}>
            {formatProductCount(products.total)}
          </span>
        )}
      </div>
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
