import { getDelivery } from '../../../../api'
import styles from './pickup-shops.module.css'

export async function PickupShops() {
  const delivery = await getDelivery()

  if (!delivery) {
    return (
      <p>The shops could not be loaded right now. Please try again later.</p>
    )
  }

  return (
    <div className={styles.shops}>
      <p className={styles.title}>Shop addresses:</p>
      <ul className={styles.list}>
        {delivery.shops.map(({ id, name, address, openingHours }) => (
          <li key={id}>
            <strong>{name}</strong>, {address}. {openingHours}
          </li>
        ))}
      </ul>
    </div>
  )
}
