import { Heading } from '@swoosh/ui'
import { PageBreadcrumbs } from '@/shared/components'
import { HOME_LINK } from '@/shared/constants'
import { CustomOrderPanel } from '../custom-order-panel'
import { OrderConditions } from './order-conditions'
import styles from './custom-order-screen.module.css'

export function CustomOrderScreen() {
  const title = 'Custom order'

  return (
    <div className={styles.screen}>
      <PageBreadcrumbs links={[HOME_LINK]} current={title} />
      <Heading level={1}>{title}</Heading>
      <p className={styles.intro}>
        Looking for a pair that you cannot find in our catalog? Tell us which
        one it is, and we will try to get it for you: a sneaker that suits your
        style, ordered just for you.
      </p>
      <div className={styles.columns}>
        <OrderConditions />
        <CustomOrderPanel />
      </div>
    </div>
  )
}
