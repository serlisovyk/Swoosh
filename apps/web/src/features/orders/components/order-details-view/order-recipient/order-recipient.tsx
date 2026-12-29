import { toAddressLine } from '@swoosh/shared'
import { Icon } from '@swoosh/ui'
import { visuallyHidden } from '@/shared/styles'
import type { OrderRecipientProps } from '../../../types'
import styles from './order-recipient.module.css'

export function OrderRecipient({ order }: OrderRecipientProps) {
  const { firstName, lastName, shop, address, phone, email, comment } = order

  return (
    <section className={styles.recipient} aria-label="Recipient">
      <div className={styles.header}>
        <p className={styles.name}>
          {firstName} {lastName}
        </p>
        <p className={styles.label}>
          <Icon name="map-pin" />
          {shop ? 'Pickup shop' : 'Delivery address'}
        </p>
      </div>
      <dl className={styles.facts}>
        <div>
          <dt className={visuallyHidden.hidden}>Address</dt>
          {shop && (
            <dd className={styles.value}>
              {shop.name}, {shop.address}
            </dd>
          )}
          {shop?.openingHours && (
            <dd className={styles.value}>{shop.openingHours}</dd>
          )}
          {address && (
            <dd className={styles.value}>{toAddressLine(address)}</dd>
          )}
        </div>
        <div>
          <dt className={styles.term}>Phone</dt>
          <dd className={styles.value}>{phone}</dd>
        </div>
        <div>
          <dt className={styles.term}>Email</dt>
          <dd className={styles.value}>{email}</dd>
        </div>
        {comment && (
          <div className={styles.comment}>
            <dt className={styles.term}>Comment</dt>
            <dd className={styles.value}>{comment}</dd>
          </div>
        )}
      </dl>
    </section>
  )
}
