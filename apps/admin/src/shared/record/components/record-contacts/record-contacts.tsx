import { AppLink } from '@/shared/components'
import type { RecordContactsProps } from '../../types'
import styles from './record-contacts.module.css'

export function RecordContacts({ name, email, phone }: RecordContactsProps) {
  const address = encodeURIComponent(email).replace('%40', '@')

  return (
    <>
      {name && <p>{name}</p>}
      <AppLink href={`mailto:${address}`} className={styles.link}>
        {email}
      </AppLink>
      {phone && (
        <AppLink href={`tel:${phone}`} className={styles.link}>
          {phone}
        </AppLink>
      )}
    </>
  )
}
