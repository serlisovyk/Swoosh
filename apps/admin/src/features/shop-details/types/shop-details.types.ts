import type { ShopDetailsQuery } from '@/shared/graphql/generated'

export type ShownShopContacts = ShopDetailsQuery['shopContacts']

export type ShownDelivery = ShopDetailsQuery['delivery']

export type PricesNoteProps = Partial<PricesValues>

export interface PricesValues {
  courierPrice: string
  freeCourierFrom: string
}

export interface ShopDetailsBlocksProps {
  shopDetails: ShopDetailsQuery
  isGuest: boolean
}

export interface ContactsBlockProps {
  contacts: ShownShopContacts
  isGuest: boolean
  onDirtyChange: (isDirty: boolean) => void
}

export interface DeliveryBlockProps {
  delivery: ShownDelivery
  isGuest: boolean
  onDirtyChange: (isDirty: boolean) => void
}
