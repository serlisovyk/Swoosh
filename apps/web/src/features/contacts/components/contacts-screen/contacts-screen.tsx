import { Suspense } from 'react'
import { Heading } from '@swoosh/ui'
import { PageBreadcrumbs } from '@/shared/components'
import { HOME_LINK } from '@/shared/constants'
import { ShopContacts } from '../shop-contacts'
import { ContactSection } from './contact-section'
import styles from './contacts-screen.module.css'

export function ContactsScreen() {
  const title = 'Contacts'

  return (
    <div className={styles.screen}>
      <div className={styles.title}>
        <PageBreadcrumbs links={[HOME_LINK]} current={title} />
        <Heading level={1}>{title}</Heading>
      </div>
      <Suspense fallback={<p className={styles.loading}>Loading the shops…</p>}>
        <ShopContacts />
      </Suspense>
      <ContactSection />
    </div>
  )
}
