import { SITE_PAGE_TEXTS } from '@swoosh/shared'
import { AboutScreen } from '@/features/about'
import { ROUTES } from '@/shared/config'
import { createPageMetadata } from '@/shared/utils'

export const metadata = createPageMetadata({
  ...SITE_PAGE_TEXTS.ABOUT,
  path: ROUTES.ABOUT,
})

export default function AboutPage() {
  return <AboutScreen />
}
