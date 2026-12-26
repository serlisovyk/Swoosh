import { ROUTES } from './routes.config'

export const ROUTE_PATTERNS = {
  CATALOG: ROUTES.CATALOG,
  CATALOG_SECTION: `${ROUTES.CATALOG}/[section]`,
  PRODUCT: '/products/[slug]',
  ACCOUNT_ORDER: `${ROUTES.ACCOUNT_ORDERS}/[id]`,
} as const
