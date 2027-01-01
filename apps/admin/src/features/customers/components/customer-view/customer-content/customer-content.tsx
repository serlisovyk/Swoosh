import { Page } from '@/shared/components'
import type { CustomerPartProps } from '../../../types'
import { CustomerContacts } from './customer-contacts'
import { CustomerOrders } from './customer-orders'
import { CustomerPurchases } from './customer-purchases'
import styles from './customer-content.module.css'

export function CustomerContent({ customer }: CustomerPartProps) {
  const { name, email } = customer

  return (
    <Page heading={name ?? email} className={styles.heading}>
      <div className={styles.summary}>
        <CustomerContacts customer={customer} />
        <CustomerPurchases customer={customer} />
      </div>
      <CustomerOrders customerId={customer.id} />
    </Page>
  )
}
