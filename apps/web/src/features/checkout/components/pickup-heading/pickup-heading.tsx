import { Heading } from '@swoosh/ui'
import styles from './pickup-heading.module.css'

export function PickupHeading() {
  return (
    <>
      <Heading level={3} className={styles.title}>
        Delivery:
      </Heading>
      <p className={styles.way}>
        <span>Pickup from a shop</span> <span>Free</span>
      </p>
    </>
  )
}
