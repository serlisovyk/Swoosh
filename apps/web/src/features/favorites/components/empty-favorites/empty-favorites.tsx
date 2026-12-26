import Link from 'next/link'
import { ButtonLink, Heading, Icon } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import styles from './empty-favorites.module.css'

export function EmptyFavorites() {
  return (
    <div className={styles.empty}>
      <span className={styles.icon} aria-hidden="true">
        <Icon name="heart" />
      </span>
      <Heading level={2} className={styles.heading}>
        Your wish list is empty
      </Heading>
      <p className={styles.text}>
        There are no products in your wish list yet. You will find plenty of
        interesting pairs on the <strong>Catalog</strong> page.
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
