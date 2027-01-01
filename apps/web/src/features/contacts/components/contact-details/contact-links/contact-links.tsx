import { toPhoneLink } from '../../../utils'
import type { ContactLinksProps } from '../../../types'
import { ContactItem } from '../../contact-item'
import styles from './contact-links.module.css'

export function ContactLinks({ contacts }: ContactLinksProps) {
  const { phone, email } = contacts

  return (
    <>
      <ContactItem icon="phone" title="Phone:">
        <a href={toPhoneLink(phone)} className={styles.phone}>
          {phone}
        </a>
      </ContactItem>
      <ContactItem icon="mail" title="Email:">
        <a href={`mailto:${email}`} className={styles.email}>
          {email}
        </a>
      </ContactItem>
    </>
  )
}
