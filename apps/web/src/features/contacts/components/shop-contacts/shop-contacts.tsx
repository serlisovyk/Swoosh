import { Tabs } from '@swoosh/ui'
import { getDelivery } from '@/features/delivery'
import { getShopContacts } from '../../api'
import { ShopPanel } from '../shop-panel'
import { ShopsUnavailable } from './shops-unavailable'
import styles from './shop-contacts.module.css'

export async function ShopContacts() {
  const [delivery, contacts] = await Promise.all([
    getDelivery(),
    getShopContacts(),
  ])

  if (!delivery) return <ShopsUnavailable contacts={contacts} />

  const shopTabs = delivery.shops.map((shop) => ({
    id: shop.id,
    label: shop.name,
    content: <ShopPanel shop={shop} contacts={contacts} />,
  }))

  return (
    <Tabs
      aria-label="Our shops"
      variant="framed"
      className={styles.shops}
      tabs={shopTabs}
    />
  )
}
