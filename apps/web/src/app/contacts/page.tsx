import { ContactsScreen } from '@/features/contacts'
import { ROUTES } from '@/shared/config'
import { createPageMetadata } from '@/shared/utils'

export const metadata = createPageMetadata({
  title: 'Contacts',
  description:
    'The phone, the email and the shops of Swoosh Store, and a form for your question.',
  path: ROUTES.CONTACTS,
})

export default function ContactsPage() {
  return <ContactsScreen />
}
