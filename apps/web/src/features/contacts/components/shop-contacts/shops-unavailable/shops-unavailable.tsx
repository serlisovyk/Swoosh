import type { ShopsUnavailableProps } from '../../../types'
import { ContactDetails } from '../../contact-details'
import styles from './shops-unavailable.module.css'

export function ShopsUnavailable({ contacts }: ShopsUnavailableProps) {
  return (
    <div className={styles.unavailable}>
      <p className={styles.message}>
        The shops could not be loaded right now. Please try again later.
      </p>
      <ContactDetails contacts={contacts} />
    </div>
  )
}
