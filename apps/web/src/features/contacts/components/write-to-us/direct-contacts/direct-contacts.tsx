import { getShopContacts } from '../../../api'
import { toPhoneLink } from '../../../utils'
import type { DirectContactsProps } from '../../../types'
import { ContactsPageHint } from '../contacts-page-hint'

export async function DirectContacts({ hasPhone }: DirectContactsProps) {
  const contacts = await getShopContacts()

  if (!contacts) return <ContactsPageHint />

  const { phone, email } = contacts

  return (
    <>
      write to us at <a href={`mailto:${email}`}>{email}</a>
      {hasPhone && (
        <>
          {' '}
          or call <a href={toPhoneLink(phone)}>{phone}</a>
        </>
      )}
    </>
  )
}
