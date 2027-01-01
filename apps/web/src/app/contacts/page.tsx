import { SITE_PAGE_TEXTS } from '@swoosh/shared'
import { ContactsScreen } from '@/features/contacts'
import { ROUTES } from '@/shared/config'
import { createPageMetadata } from '@/shared/utils'

export const metadata = createPageMetadata({
  ...SITE_PAGE_TEXTS.CONTACTS,
  path: ROUTES.CONTACTS,
})

export default function ContactsPage() {
  return <ContactsScreen />
}
