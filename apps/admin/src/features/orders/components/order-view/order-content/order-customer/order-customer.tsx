import { RecordSection } from '@/shared/record'
import { isStaffOrder } from '../../../../utils'
import { HIDDEN_TEXT } from '../../../../constants'
import type { OrderPartProps } from '../../../../types'
import styles from './order-customer.module.css'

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
      <p>
        {firstName} {lastName}
      </p>
      <a href={`mailto:${email}`} className={styles.link}>
        {email}
      </a>
      <a href={`tel:${phone}`} className={styles.link}>
        {phone}
      </a>
    </RecordSection>
  )
}
