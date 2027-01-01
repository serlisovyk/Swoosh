import { SITE_PAGE_TEXTS } from '@swoosh/shared'
import { PrivacyScreen } from '@/features/privacy'
import { ROUTES } from '@/shared/config'
import { createPageMetadata } from '@/shared/utils'

export const metadata = createPageMetadata({
  ...SITE_PAGE_TEXTS.PRIVACY,
  path: ROUTES.PRIVACY,
})

export default function PrivacyPage() {
  return <PrivacyScreen />
}
