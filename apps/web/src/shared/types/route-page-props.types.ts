import type { ROUTE_PATTERNS } from '@/shared/config'

export type RoutePageProps<Name extends keyof typeof ROUTE_PATTERNS> =
  PageProps<(typeof ROUTE_PATTERNS)[Name]>
