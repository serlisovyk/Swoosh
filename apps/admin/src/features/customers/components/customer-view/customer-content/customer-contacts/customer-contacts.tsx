import { ROLE_LABELS } from '@/shared/constants'
import { RecordContacts, RecordSection } from '@/shared/record'
import { STAFF_ROLES } from '@/shared/session'
import { formatDateTime } from '@/shared/utils'
import type { CustomerPartProps } from '../../../../types'

export function CustomerContacts({ customer }: CustomerPartProps) {
  const { email, phone, role, emailConfirmedAt, createdAt } = customer

  const isStaff = STAFF_ROLES.includes(role)

  return (
    <RecordSection title="Contacts">
      <RecordContacts email={email} phone={phone ?? undefined} />
      {emailConfirmedAt && (
        <p>Email confirmed: {formatDateTime(emailConfirmedAt)}</p>
      )}
      {!emailConfirmedAt && <p>Email not confirmed</p>}
      <p>Registered: {formatDateTime(createdAt)}</p>
      {isStaff && <p>Works in the shop: {ROLE_LABELS[role]}</p>}
    </RecordSection>
  )
}
