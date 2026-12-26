import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs, Heading } from '@swoosh/ui'
import { getCategories } from '@/features/categories'
import { HOME_LINK } from '@/shared/constants'
import { getProducts } from '../../api'
import { CatalogResults } from '../catalog-results'
import {
  findCatalogSection,
  formatProductCount,
  readCatalogAddress,
} from '../../utils'
import type { CatalogContentProps } from '../../types'
import styles from './catalog-content.module.css'

export async function CatalogContent({
  params,
  searchParams,
}: CatalogContentProps) {
  const route = await params

  const section = findCatalogSection(route?.section)

  if (!section) notFound()

  const address = readCatalogAddress(section, await searchParams)

  const categories = await getCategories()
  const category = categories?.find(({ slug }) => slug === address.category)

  const input = {
    ...section.filter,
    categoryIds: category && [category.id],
    page: address.page,
    pageSize: address.pageSize,
  }

  const products = categories && (await getProducts(input))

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
      <CatalogResults
        address={{ ...address, category: category?.slug }}
        products={products}
      />
    </>
  )
}
