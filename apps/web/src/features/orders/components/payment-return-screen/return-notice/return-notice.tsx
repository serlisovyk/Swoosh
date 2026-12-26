import Link from 'next/link'
import { Breadcrumbs, ButtonLink, Heading } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import { HOME_LINK } from '@/shared/constants'
import styles from './return-notice.module.css'

export function ReturnNotice() {
  const title = 'Payment'

  return (
    <>
      <Breadcrumbs as={Link} links={[HOME_LINK]} current={title} />
      <Heading level={1}>{title}</Heading>
      <div className={styles.notice}>
        <p className={styles.text}>
          You can see the state of your order in the letter we sent you and in
          “My orders”.
        </p>
        <ButtonLink
          as={Link}
          href={ROUTES.ACCOUNT_ORDERS}
          variant="orange"
          icon="arrow-right"
        >
          My orders
        </ButtonLink>
        <ButtonLink as={Link} href={ROUTES.CATALOG} variant="outline">
          Go to the catalog
        </ButtonLink>
      </div>
    </>
  )
}
