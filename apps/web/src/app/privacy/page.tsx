import { SITE_PAGE } from '@swoosh/shared'
import { PrivacyScreen } from '@/features/privacy'
import { ROUTES } from '@/shared/config'
import { getPageTexts } from '@/shared/page-titles'
import { createPageMetadata } from '@/shared/utils'

export async function generateMetadata() {
  const texts = await getPageTexts(SITE_PAGE.PRIVACY)

  return createPageMetadata({ ...texts, path: ROUTES.PRIVACY })
}

export default function PrivacyPage() {
  return <PrivacyScreen />
}
