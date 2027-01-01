import type { ContactDetailsProps } from '../../types'
import { ContactLinks } from './contact-links'
import { SocialNetworks } from './social-networks'
import styles from './contact-details.module.css'

export function ContactDetails({ contacts, children }: ContactDetailsProps) {
  return (
    <div className={styles.details}>
      <ul className={styles.list}>
        {children}
        {contacts ? (
          <ContactLinks contacts={contacts} />
        ) : (
          <li className={styles.unavailable}>
            The phone and the email could not be loaded right now. Please try
            again later.
          </li>
        )}
      </ul>
      <SocialNetworks />
    </div>
  )
}
