import { PICKUP_SHOPS, SHOP_EMAIL, SHOP_PHONE } from '@swoosh/shared'
import styles from './footer-contacts.module.css'

export function FooterContacts() {
  return (
    <address className={styles.contacts}>
      {PICKUP_SHOPS.map(({ id, address }) => (
        <span key={id}>{address}</span>
      ))}
      <a href={`tel:${SHOP_PHONE}`} className={styles.link}>
        {SHOP_PHONE}
      </a>
      <a href={`mailto:${SHOP_EMAIL}`} className={styles.link}>
        {SHOP_EMAIL}
      </a>
    </address>
  )
}
