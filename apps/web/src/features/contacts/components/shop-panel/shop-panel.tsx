import type { ShopPanelProps } from '../../types'
import { ContactDetails } from '../contact-details'
import { ContactItem } from '../contact-item'
import { ShopMap } from './shop-map'
import styles from './shop-panel.module.css'

export function ShopPanel({ shop, contacts }: ShopPanelProps) {
  const { address, openingHours } = shop

  return (
    <div className={styles.panel}>
      <ContactDetails contacts={contacts}>
        <ContactItem icon="map-pin" title="Address:">
          <span>{address}</span>
          <span>{openingHours}</span>
        </ContactItem>
      </ContactDetails>
      <ShopMap shop={shop} />
    </div>
  )
}
