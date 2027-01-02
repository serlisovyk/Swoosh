import type { SITE_PAGE } from '../constants'

export type SitePage = (typeof SITE_PAGE)[keyof typeof SITE_PAGE]
