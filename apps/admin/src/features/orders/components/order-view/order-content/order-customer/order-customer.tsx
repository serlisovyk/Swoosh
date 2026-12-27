import type { OrderPartProps } from '../../../../types'
import { OrderSection } from '../../../order-section'
import styles from './order-customer.module.css'

export function OrderCustomer({ order }: OrderPartProps) {
  const { firstName, lastName, email, phone } = order

  return (
    <OrderSection title="Customer">
      <p>
        {firstName} {lastName}
      </p>
      <a href={`mailto:${email}`} className={styles.link}>
        {email}
      </a>
      <a href={`tel:${phone}`} className={styles.link}>
        {phone}
      </a>
    </OrderSection>
  )
}
