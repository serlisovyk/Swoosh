import { Icon } from '@swoosh/ui'
import type { EmptyAddressProps } from '../../../types'
import { AddressPanel } from '../address-panel'
import styles from './empty-address.module.css'

export function EmptyAddress({ onAdd }: EmptyAddressProps) {
  return (
    <AddressPanel title="No address yet">
      <div className={styles.row}>
        <button type="button" className={styles.add} onClick={onAdd}>
          <span className={styles.circle}>
            <Icon name="plus" />
          </span>
          Add address
        </button>
      </div>
    </AddressPanel>
  )
}
