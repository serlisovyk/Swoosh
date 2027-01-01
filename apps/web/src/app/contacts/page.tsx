import { SITE_PAGE } from '@swoosh/shared'
import { ContactsScreen } from '@/features/contacts'
import { ROUTES } from '@/shared/config'
import { getPageTexts } from '@/shared/page-titles'
import { createPageMetadata } from '@/shared/utils'

export async function generateMetadata() {
  const texts = await getPageTexts(SITE_PAGE.CONTACTS)

  return createPageMetadata({ ...texts, path: ROUTES.CONTACTS })
}

export default function ContactsPage() {
  return <ContactsScreen />
}
