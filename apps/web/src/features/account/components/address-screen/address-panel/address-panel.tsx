import { Heading, Icon } from '@swoosh/ui'
import type { AddressPanelProps } from '../../../types'
import styles from './address-panel.module.css'

export function AddressPanel({ title, children }: AddressPanelProps) {
  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        {title && (
          <Heading level={3} className={styles.title}>
            {title}
          </Heading>
        )}
        <p className={styles.label}>
          <Icon name="map-pin" />
          Delivery address
        </p>
      </div>
      {children}
    </div>
  )
}
