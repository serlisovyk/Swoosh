import type { PropsWithChildren } from 'react'
import { SHOP_EMAIL, SHOP_PHONE } from '@swoosh/shared'
import { ContactItem } from '../contact-item'
import { SocialNetworks } from './social-networks'
import styles from './contact-details.module.css'

export function ContactDetails({ children }: PropsWithChildren) {
  return (
    <div className={styles.details}>
      <ul className={styles.list}>
        {children}
        <ContactItem icon="phone" title="Phone:">
          <a href={`tel:${SHOP_PHONE}`} className={styles.phone}>
            {SHOP_PHONE}
          </a>
        </ContactItem>
        <ContactItem icon="mail" title="Email:">
          <a href={`mailto:${SHOP_EMAIL}`} className={styles.email}>
            {SHOP_EMAIL}
          </a>
        </ContactItem>
      </ul>
      <SocialNetworks />
    </div>
  )
}
