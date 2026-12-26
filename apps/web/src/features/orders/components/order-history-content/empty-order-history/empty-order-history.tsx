import Link from 'next/link'
import { ButtonLink, Heading, Icon } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import styles from './empty-order-history.module.css'

export function EmptyOrderHistory() {
  return (
    <div className={styles.empty}>
      <span className={styles.icon} aria-hidden="true">
        <Icon name="layout-list" />
      </span>
      <Heading level={3} className={styles.heading}>
        No orders yet
      </Heading>
      <p className={styles.text}>
        Your orders will appear here. You will find plenty of interesting pairs
        on the <strong>Catalog</strong> page.
      </p>
      <ButtonLink
        as={Link}
        href={ROUTES.CATALOG}
        variant="orange"
        icon="arrow-right"
      >
        Go to the catalog
      </ButtonLink>
    </div>
  )
}
