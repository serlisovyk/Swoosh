'use client'

import { Icon } from '@swoosh/ui'
import { useSession } from '@/shared/session'
import type { SavedAddressProps } from '../../../types'
import { AddressPanel } from '../address-panel'
import styles from './saved-address.module.css'

export function SavedAddress({
  address,
  isDeleting,
  onEdit,
  onDelete,
}: SavedAddressProps) {
  const { user } = useSession()

  if (!user) return

  const { company, region, city, street, house, postalCode } = address
  const { name, phone, email } = user

  const streetLine = [street, house].filter(Boolean).join(', ')

  const handleDelete = () => void onDelete()

  return (
    <AddressPanel title={name ?? undefined}>
      <div className={styles.details}>
        <p className={styles.lines}>
          {company && <span>{company}</span>}
          {streetLine && <span>{streetLine}</span>}
          {city && <span>{city}</span>}
          {region && <span>{region}</span>}
          {postalCode && <span>{postalCode}</span>}
        </p>
        <dl className={styles.contacts}>
          {phone && (
            <div>
              <dt className={styles.term}>Phone</dt>
              <dd className={styles.value}>{phone}</dd>
            </div>
          )}
          <div>
            <dt className={styles.term}>Email</dt>
            <dd className={styles.value}>{email}</dd>
          </div>
        </dl>
      </div>
      <div className={styles.actions}>
        <button type="button" className={styles.action} onClick={onEdit}>
          <Icon name="pencil" />
          Edit
        </button>
        <button
          type="button"
          className={styles.action}
          disabled={isDeleting}
          onClick={handleDelete}
        >
          <Icon name="trash" />
          Delete
        </button>
      </div>
    </AddressPanel>
  )
}
