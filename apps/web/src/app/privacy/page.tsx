import { PrivacyScreen } from '@/features/privacy'
import { ROUTES } from '@/shared/config'
import { createPageMetadata } from '@/shared/utils'

export const metadata = createPageMetadata({
  title: 'Privacy policy',
  description:
    'What data the shop collects, what it is used for, who receives it and how long it is kept.',
  path: ROUTES.PRIVACY,
})

export default function PrivacyPage() {
  return <PrivacyScreen />
}
