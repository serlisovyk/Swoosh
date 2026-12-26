import Link from 'next/link'
import { ButtonLink, Heading } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import type { OrderNotFoundProps } from '../../types'
import styles from './order-not-found.module.css'

export function OrderNotFound({ headingLevel = 1 }: OrderNotFoundProps) {
  return (
    <div className={styles.notFound}>
      <Heading level={headingLevel}>Order not found</Heading>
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
