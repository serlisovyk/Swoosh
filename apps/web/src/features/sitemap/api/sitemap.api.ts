import type { MetadataRoute } from 'next'
import { getArticles, getBlogHref } from '@/features/blog'
import { getProducts } from '@/features/catalog'
import { getCategories } from '@/features/categories'
import { ROUTES } from '@/shared/config'
import { ArticleTopic } from '@/shared/graphql/generated'
import { toAbsoluteUrl } from '@/shared/utils'
import { readEveryPage } from '../utils'
import { SITEMAP_PAGE_SIZE, SITEMAP_PATHS } from '../constants'

export async function getSitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products, articles] = await Promise.all([
    getCategories(),
    readEveryPage((page) => getProducts({ page, pageSize: SITEMAP_PAGE_SIZE })),
    readEveryPage((page) => getArticles({ page, pageSize: SITEMAP_PAGE_SIZE })),
  ])

  const topicPaths = Object.values(ArticleTopic).map((topic) =>
    getBlogHref({ topic, page: 1 }),
  )
  const categoryPaths = (categories ?? []).map(({ slug }) =>
    ROUTES.CATEGORY(slug),
  )
  const productPaths = products.map(({ slug }) => ROUTES.PRODUCT(slug))

  const paths = [
    ...SITEMAP_PATHS,
    ...topicPaths,
    ...categoryPaths,
    ...productPaths,
  ]
  const pageEntries = paths.map((path) => ({ url: toAbsoluteUrl(path) }))
  const articleEntries = articles.map(({ slug, publishedAt }) => ({
    url: toAbsoluteUrl(ROUTES.ARTICLE(slug)),
    ...(publishedAt && { lastModified: publishedAt }),
  }))

  return [...pageEntries, ...articleEntries]
}
