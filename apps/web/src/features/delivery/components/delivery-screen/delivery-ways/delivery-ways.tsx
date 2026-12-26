import { Suspense } from 'react'
import { Heading } from '@swoosh/ui'
import { CourierTerms } from './courier-terms'
import { PickupShops } from './pickup-shops'
import section from '../../../styles/section.module.css'
import styles from '../../../styles/ways.module.css'

export function DeliveryWays() {
  return (
    <section className={section.section}>
      <Heading level={2}>Delivery</Heading>
      <p>When you place an order, choose one of these ways to get it.</p>
      <ol className={styles.ways}>
        <li className={styles.way}>
          <div>
            <Heading level={3}>Courier to your door</Heading>
            <p>
              A courier brings the order to the address you give us.{' '}
              <Suspense>
                <CourierTerms />
              </Suspense>
            </p>
          </div>
        </li>
        <li className={styles.way}>
          <div>
            <Heading level={3}>Free pickup from our shops</Heading>
            <p>
              Choose a shop when you order and collect the pairs there. Pickup
              costs nothing.
            </p>
            <Suspense fallback={<p>Loading the shops…</p>}>
              <PickupShops />
            </Suspense>
          </div>
        </li>
      </ol>
    </section>
  )
}
