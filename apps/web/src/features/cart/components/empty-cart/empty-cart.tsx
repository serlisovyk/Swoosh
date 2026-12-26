import Link from 'next/link'
import { ButtonLink, Heading, Icon } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import headingStyles from '../../styles/heading.module.css'
import styles from './empty-cart.module.css'

export function EmptyCart() {
  return (
    <div className={styles.empty}>
      <span className={styles.icon} aria-hidden="true">
        <Icon name="handbag" />
      </span>
      <Heading level={2} className={headingStyles.heading}>
        Your cart is empty right now
      </Heading>
      <p className={styles.text}>
        Before you check out, add some products to the cart. You will find
        plenty of interesting pairs on the <strong>Catalog</strong> page.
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
