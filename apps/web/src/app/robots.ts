import type { MetadataRoute } from 'next'
import { ROUTES } from '@/shared/config'
import { toAbsoluteUrl } from '@/shared/utils'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: ROUTES.HOME },
    sitemap: toAbsoluteUrl(ROUTES.SITEMAP),
  }
}
