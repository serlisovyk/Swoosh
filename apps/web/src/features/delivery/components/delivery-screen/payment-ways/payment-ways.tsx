import {
  formatPrice,
  ONLINE_PAYMENT_MAX,
  PAYMENT_WAIT_HOURS,
} from '@swoosh/shared'
import { Heading } from '@swoosh/ui'
import section from '../../../styles/section.module.css'
import styles from '../../../styles/ways.module.css'

export function PaymentWays() {
  return (
    <section id="payment" className={section.section}>
      <Heading level={2}>Payment</Heading>
      <p>You choose how to pay when you place the order.</p>
      <ol className={styles.ways}>
        <li className={styles.way}>
          <div>
            <Heading level={3}>Online by card</Heading>
            <p>
              Pay up to {formatPrice(ONLINE_PAYMENT_MAX)} on the page of Stripe:
              the shop never sees your card. An order that is not paid within{' '}
              {PAYMENT_WAIT_HOURS} hours is cancelled. Stripe works here in test
              mode, so no real money is taken.
            </p>
          </div>
        </li>
        <li className={styles.way}>
          <div>
            <Heading level={3}>By card or cash on receipt</Heading>
            <p>
              Pay when the courier brings the order, or when you pick it up in a
              shop.
            </p>
          </div>
        </li>
      </ol>
    </section>
  )
}
