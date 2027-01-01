import { SITE_PAGE } from '@swoosh/shared'
import { AboutScreen } from '@/features/about'
import { ROUTES } from '@/shared/config'
import { getPageTexts } from '@/shared/page-titles'
import { createPageMetadata } from '@/shared/utils'

export async function generateMetadata() {
  const texts = await getPageTexts(SITE_PAGE.ABOUT)

  return createPageMetadata({ ...texts, path: ROUTES.ABOUT })
}

export default function AboutPage() {
  return <AboutScreen />
}
