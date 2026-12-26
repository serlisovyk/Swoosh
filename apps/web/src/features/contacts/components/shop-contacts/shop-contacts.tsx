import { Tabs } from '@swoosh/ui'
import { getDelivery } from '@/features/delivery'
import { ShopPanel } from '../shop-panel'
import { ShopsUnavailable } from './shops-unavailable'
import styles from './shop-contacts.module.css'

export async function ShopContacts() {
  const delivery = await getDelivery()

  if (!delivery) return <ShopsUnavailable />

  return (
    <Tabs
      aria-label="Our shops"
      variant="framed"
      className={styles.shops}
      tabs={delivery.shops.map((shop) => ({
        id: shop.id,
        label: shop.name,
        content: <ShopPanel shop={shop} />,
      }))}
    />
  )
}
