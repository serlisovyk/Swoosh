import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SITE_PAGE } from '@swoosh/shared'
import { getCategories } from '@/features/categories'
import { HIDDEN_PAGE_METADATA, ROUTES } from '@/shared/config'
import { getPageTexts } from '@/shared/page-titles'
import { createPageMetadata } from '@/shared/utils'
import {
  findCatalogSection,
  getCatalogHref,
  isListVariant,
  readCatalogAddress,
  toProductsInput,
} from '../../utils'
import { SEARCH_PAGE_NAME } from '../../constants'
import type { CatalogScreenProps } from '../../types'
import { getProducts } from '../products'

export async function getCatalogMetadata({
  params,
  searchParams,
}: CatalogScreenProps): Promise<Metadata> {
  const route = await params

  const section = findCatalogSection(route?.section)

  if (!section) notFound()

  const query = await searchParams

  const address = readCatalogAddress(section, query)

  const categories = address.category ? await getCategories() : []

  if (!categories) return {}

  const category = categories.find(({ slug }) => slug === address.category)
  const shownAddress = { ...address, category: category?.slug }

  const listName = category?.name ?? section.title
  const name = address.search ? SEARCH_PAGE_NAME : listName
  const { page } = address
  const title = page > 1 ? `${name}, page ${page}` : name

  if (isListVariant(shownAddress)) return { ...HIDDEN_PAGE_METADATA, title }

  if (page > 1) {
    const input = toProductsInput(address, category?.id)

    const products = await getProducts(input)
    const isPastLastPage = products?.items.length === 0

    if (isPastLastPage) return { ...HIDDEN_PAGE_METADATA, title }
  }

  const path = getCatalogHref(shownAddress)

  if (path === ROUTES.CATALOG) {
    const texts = await getPageTexts(SITE_PAGE.CATALOG)

    return createPageMetadata({ ...texts, path })
  }

  return createPageMetadata({
    title,
    description: `${name}: original sneakers, by courier or free to pick up in one of our shops.`,
    path,
  })
}
