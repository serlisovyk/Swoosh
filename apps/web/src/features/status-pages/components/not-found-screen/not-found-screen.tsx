import Link from 'next/link'
import { SHOP_NAME } from '@swoosh/shared'
import { Breadcrumbs, ButtonLink, Heading } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import styles from './not-found-screen.module.css'

export function NotFoundScreen() {
  return (
    <div className={styles.screen}>
      <Breadcrumbs
        as={Link}
        links={[{ label: SHOP_NAME, href: ROUTES.HOME }]}
        current="Page not found"
        className={styles.breadcrumbs}
      />
      <div className={styles.content}>
        <Heading level={1} isUppercase className={styles.heading}>
          <span className={styles.lead}>Error</span>{' '}
          <span className={styles.title}>Page not found</span>
        </Heading>
        <div className={styles.picture}>
          <span className={styles.digits} aria-hidden="true">
            404
          </span>
        </div>
        <div className={styles.details}>
          <p className={styles.text}>
            The page you asked for was not found. It may have been removed, or
            its address has changed.
          </p>
          <div className={styles.actions}>
            <ButtonLink as={Link} href={ROUTES.HOME} icon="arrow-right">
              Home page
            </ButtonLink>
            <ButtonLink as={Link} href={ROUTES.CATALOG} variant="outline">
              Catalog
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  )
}
