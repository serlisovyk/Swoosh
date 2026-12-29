import { HIDDEN_TEXT } from '@/shared/constants'
import { RecordContacts, RecordSection } from '@/shared/record'
import { isStaffOrder } from '../../../../utils'
import type { OrderPartProps } from '../../../../types'

export function OrderCustomer({ order }: OrderPartProps) {
  if (!isStaffOrder(order)) {
    return (
      <RecordSection title="Customer">
        <p>{HIDDEN_TEXT}</p>
      </RecordSection>
    )
  }

  const { firstName, lastName, email, phone } = order

  return (
    <RecordSection title="Customer">
      <RecordContacts
        name={`${firstName} ${lastName}`}
        email={email}
        phone={phone}
      />
    </RecordSection>
  )
}
