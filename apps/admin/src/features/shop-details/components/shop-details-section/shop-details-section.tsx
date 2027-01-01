import { useRef } from 'react'
import { LoadFailure, Spinner } from '@swoosh/ui'
import { useIsGuest } from '@/shared/session'
import { useShopDetailsQuery } from '../../queries'
import {
  GUEST_REASON,
  GUEST_REASON_ID,
  SHOP_DETAILS_NOTE,
} from '../../constants'
import { ShopDetailsBlocks } from '../shop-details-blocks'
import styles from './shop-details-section.module.css'

export function ShopDetailsSection() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const isGuest = useIsGuest()

  const { shopDetails, isLoading, errorMessage, reload } = useShopDetailsQuery()

  async function handleRetry() {
    sectionRef.current?.focus()
    await reload()
  }

  return (
    <div ref={sectionRef} tabIndex={-1} className={styles.section}>
      <p>{SHOP_DETAILS_NOTE}</p>
      {isGuest && <p id={GUEST_REASON_ID}>{GUEST_REASON}</p>}
      {errorMessage && (
        <LoadFailure message={errorMessage} onRetry={handleRetry} />
      )}
      {isLoading && !shopDetails && <Spinner />}
      {shopDetails && (
        <ShopDetailsBlocks
          shopDetails={shopDetails}
          isGuest={isGuest}
          reload={reload}
        />
      )}
    </div>
  )
}
