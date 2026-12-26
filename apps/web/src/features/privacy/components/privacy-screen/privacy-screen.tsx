import Link from 'next/link'
import { SHOP_EMAIL, SHOP_NAME } from '@swoosh/shared'
import { Breadcrumbs, Heading } from '@swoosh/ui'
import { HOME_LINK } from '@/shared/constants'
import { longText } from '@/shared/styles'
import { BrowserStorage } from './browser-storage'
import { CollectedData } from './collected-data'
import { DataUse } from './data-use'
import { OutsideServices } from './outside-services'
import { StoragePeriods } from './storage-periods'
import { YourChoices } from './your-choices'
import styles from './privacy-screen.module.css'

export function PrivacyScreen() {
  return (
    <div className={styles.screen}>
      <Breadcrumbs as={Link} links={[HOME_LINK]} current="Privacy policy" />
      <Heading level={1}>Privacy policy</Heading>
      <div className={longText.text}>
        <div className={longText.note}>
          <p>
            This page says what data {SHOP_NAME} collects, what it is used for,
            who receives it and how long it is kept.
          </p>
          <p>
            If you have a question about your data, write to us at{' '}
            <a href={`mailto:${SHOP_EMAIL}`}>{SHOP_EMAIL}</a>.
          </p>
        </div>
        <div className={longText.numbered}>
          <CollectedData />
          <DataUse />
          <BrowserStorage />
          <OutsideServices />
          <StoragePeriods />
          <YourChoices />
        </div>
      </div>
    </div>
  )
}
