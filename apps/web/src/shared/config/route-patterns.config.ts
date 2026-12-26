import { ROUTES } from './routes.config'

export const ROUTE_PATTERNS = {
  CATALOG: ROUTES.CATALOG,
  CATALOG_SECTION: `${ROUTES.CATALOG}/[section]`,
  PRODUCT: '/products/[slug]',
  BLOG: ROUTES.BLOG,
  ARTICLE: `${ROUTES.BLOG}/[slug]`,
  ACCOUNT_ORDER: `${ROUTES.ACCOUNT_ORDERS}/[id]`,
} as const
