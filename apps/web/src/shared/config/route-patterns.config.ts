import { ROUTES } from './routes.config'

export const ROUTE_PATTERNS = {
  CATALOG: ROUTES.CATALOG,
  CATALOG_SECTION: `${ROUTES.CATALOG}/[section]`,
} as const
