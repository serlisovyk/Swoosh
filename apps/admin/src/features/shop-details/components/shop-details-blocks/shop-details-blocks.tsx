import { useState } from 'react'
import { UnsavedGuard } from '@/shared/components'
import type { ShopDetailsBlocksProps } from '../../types'
import { ContactsBlock } from '../contacts-block'
import { DeliveryBlock } from '../delivery-block'
import { PickupBlock } from '../pickup-block'

export function ShopDetailsBlocks({
  shopDetails,
  isGuest,
  reload,
}: ShopDetailsBlocksProps) {
  const [isContactsDirty, setIsContactsDirty] = useState(false)
  const [isPricesDirty, setIsPricesDirty] = useState(false)

  return (
    <>
      <ContactsBlock
        contacts={shopDetails.shopContacts}
        isGuest={isGuest}
        onDirtyChange={setIsContactsDirty}
      />
      <DeliveryBlock
        delivery={shopDetails.delivery}
        isGuest={isGuest}
        onDirtyChange={setIsPricesDirty}
      />
      <PickupBlock
        shops={shopDetails.adminPickupShops}
        isGuest={isGuest}
        reload={reload}
      />
      <UnsavedGuard hasUnsaved={isContactsDirty || isPricesDirty} />
    </>
  )
}
