import type { RecordContactsProps } from '../../types'
import styles from './record-contacts.module.css'

export function RecordContacts({ name, email, phone }: RecordContactsProps) {
  const address = encodeURIComponent(email).replace('%40', '@')

  return (
    <>
      <p>{name}</p>
      <a href={`mailto:${address}`} className={styles.link}>
        {email}
      </a>
      {phone && (
        <a href={`tel:${phone}`} className={styles.link}>
          {phone}
        </a>
      )}
    </>
  )
}
