'use client'

import Link from 'next/link'
import { Breadcrumbs, Heading } from '@swoosh/ui'
import { OrderTable } from '@/features/orders'
import { HOME_LINK } from '@/shared/constants'
import { useSession } from '@/shared/session'
import type { PlacedOrderProps } from '../../types'
import { OrderFacts } from './order-facts'
import styles from './placed-order-details.module.css'

export function PlacedOrderDetails({ order }: PlacedOrderProps) {
  const { isGuest } = useSession()

  const title = 'Order placed'

  return (
    <>
      <Breadcrumbs as={Link} links={[HOME_LINK]} current={title} />
      <Heading level={1}>{title}</Heading>
      <div className={styles.order}>
        <p className={styles.thanks}>Thank you! Your order has been placed.</p>
        <OrderFacts order={order} />
        <Heading level={2} className={styles.heading}>
          Order details:
        </Heading>
        <OrderTable order={order} />
        <p className={styles.note}>
          We sent the details of your order by email.
        </p>
        {isGuest && (
          <p className={styles.note}>
            If you asked for an account, the letter tells how to sign in.
          </p>
        )}
      </div>
    </>
  )
}
