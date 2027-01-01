import { Suspense } from 'react'
import type { WriteToUsProps } from '../../types'
import { ContactsPageHint } from './contacts-page-hint'
import { DirectContacts } from './direct-contacts'

export function WriteToUs({ hasPhone = false }: WriteToUsProps) {
  return (
    <Suspense fallback={<ContactsPageHint />}>
      <DirectContacts hasPhone={hasPhone} />
    </Suspense>
  )
}
