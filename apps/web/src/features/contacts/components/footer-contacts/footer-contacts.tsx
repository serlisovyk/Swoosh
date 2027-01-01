import { getDelivery } from '@/features/delivery'
import { getShopContacts } from '../../api'
import { toPhoneLink } from '../../utils'
import styles from './footer-contacts.module.css'

export async function FooterContacts() {
  const [delivery, contacts] = await Promise.all([
    getDelivery(),
    getShopContacts(),
  ])

  return (
    <address className={styles.contacts}>
      {delivery?.shops.map(({ id, address }) => (
        <span key={id}>{address}</span>
      ))}
      {contacts && (
        <>
          <a href={toPhoneLink(contacts.phone)} className={styles.link}>
            {contacts.phone}
          </a>
          <a href={`mailto:${contacts.email}`} className={styles.link}>
            {contacts.email}
          </a>
        </>
      )}
    </address>
  )
}
