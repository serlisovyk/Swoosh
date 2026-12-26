import Link from 'next/link'
import { Breadcrumbs, Heading } from '@swoosh/ui'
import { HOME_LINK } from '@/shared/constants'
import { CustomOrderNote } from './custom-order-note'
import { DeliveryWays } from './delivery-ways'
import { PaymentWays } from './payment-ways'
import styles from './delivery-screen.module.css'

export function DeliveryScreen() {
  return (
    <div className={styles.screen}>
      <Breadcrumbs
        as={Link}
        links={[HOME_LINK]}
        current="Delivery and payment"
      />
      <Heading level={1}>Delivery and payment</Heading>
      <p className={styles.intro}>
        Here is how you can get your order and how you can pay for it.
      </p>
      <DeliveryWays />
      <PaymentWays />
      <CustomOrderNote />
    </div>
  )
}
