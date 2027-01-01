import { useState } from 'react'
import { UnsavedGuard } from '@/shared/components'
import type { ShopDetailsBlocksProps } from '../../types'
import { ContactsBlock } from '../contacts-block'

export function ShopDetailsBlocks({
  shopDetails,
  isGuest,
}: ShopDetailsBlocksProps) {
  const [isContactsDirty, setIsContactsDirty] = useState(false)

  return (
    <>
      <ContactsBlock
        contacts={shopDetails.shopContacts}
        isGuest={isGuest}
        onDirtyChange={setIsContactsDirty}
      />
      <UnsavedGuard hasUnsaved={isContactsDirty} />
    </>
  )
}
