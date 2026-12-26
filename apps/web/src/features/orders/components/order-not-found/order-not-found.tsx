import Link from 'next/link'
import { ButtonLink, Heading } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import styles from './order-not-found.module.css'

export function OrderNotFound() {
  return (
    <div className={styles.notFound}>
      <Heading level={1}>Order not found</Heading>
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
