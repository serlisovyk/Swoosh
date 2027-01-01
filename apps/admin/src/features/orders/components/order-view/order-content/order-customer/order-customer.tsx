import { AppLink } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import { HIDDEN_TEXT } from '@/shared/constants'
import { RecordContacts, RecordSection } from '@/shared/record'
import { useIsAdmin } from '@/shared/session'
import { isStaffOrder } from '../../../../utils'
import type { OrderPartProps } from '../../../../types'
import styles from './order-customer.module.css'

export function OrderCustomer({ order }: OrderPartProps) {
  const isAdmin = useIsAdmin()

  if (!isStaffOrder(order)) {
    return (
      <RecordSection title="Customer">
        <p>{HIDDEN_TEXT}</p>
      </RecordSection>
    )
  }

  const { firstName, lastName, email, phone, customerId } = order

  return (
    <RecordSection title="Customer">
      <RecordContacts
        name={`${firstName} ${lastName}`}
        email={email}
        phone={phone}
      />
      {isAdmin && customerId && (
        <AppLink href={ROUTES.CUSTOMER(customerId)} className={styles.orders}>
          All orders of this customer
        </AppLink>
      )}
    </RecordSection>
  )
}
