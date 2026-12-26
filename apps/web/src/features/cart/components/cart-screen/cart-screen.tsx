import Link from 'next/link'
import { Breadcrumbs, Heading } from '@swoosh/ui'
import { HOME_LINK } from '@/shared/constants'
import { CartContent } from '../cart-content'
import styles from './cart-screen.module.css'

export function CartScreen() {
  const title = 'Shopping cart'

  return (
    <div className={styles.screen}>
      <Breadcrumbs as={Link} links={[HOME_LINK]} current={title} />
      <Heading level={1}>{title}</Heading>
      <CartContent />
    </div>
  )
}
