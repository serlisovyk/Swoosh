import type { ShopDetailsQuery } from '@/shared/graphql/generated'

export type ShownShopContacts = ShopDetailsQuery['shopContacts']

export interface ShopDetailsBlocksProps {
  shopDetails: ShopDetailsQuery
  isGuest: boolean
}

export interface ContactsBlockProps {
  contacts: ShownShopContacts
  isGuest: boolean
  onDirtyChange: (isDirty: boolean) => void
}
