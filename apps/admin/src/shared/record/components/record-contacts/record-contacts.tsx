import type { RecordContactsProps } from '../../types'
import styles from './record-contacts.module.css'

export function RecordContacts({ name, email, phone }: RecordContactsProps) {
  return (
    <>
      <p>{name}</p>
      <a href={`mailto:${email}`} className={styles.link}>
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
