import type { SITE_PAGE } from '../constants/site-page.constants'

export type SitePage = (typeof SITE_PAGE)[keyof typeof SITE_PAGE]
