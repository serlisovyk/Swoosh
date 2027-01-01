import type { ShopDetailsQuery } from '@/shared/graphql/generated'
import type { useShopClosing } from '../hooks'

export type ShownShopContacts = ShopDetailsQuery['shopContacts']

export type ShownDelivery = ShopDetailsQuery['delivery']

export type ShopRow = ShopDetailsQuery['adminPickupShops'][number]

export type ReloadShopDetails = () => Promise<void>

export type PricesNoteProps = Partial<PricesValues>

export interface PricesValues {
  courierPrice: string
  freeCourierFrom: string
}

export interface ShopDetailsBlocksProps {
  shopDetails: ShopDetailsQuery
  isGuest: boolean
  reload: ReloadShopDetails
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

export interface PickupBlockProps {
  shops: ShopRow[]
  isGuest: boolean
  reload: ReloadShopDetails
}

export interface ShopActionParts {
  isGuest: boolean
  onEdit: (shop: ShopRow) => void
  onClose: (shop: ShopRow) => void
  onReopen: (shop: ShopRow) => Promise<void>
}

export interface ShopColumnsParts extends ShopActionParts {
  shops: ShopRow[]
}

export interface ShopActionsProps extends ShopActionParts {
  shop: ShopRow
  isOnlyOpen: boolean
}

export interface ShopClosingProps {
  closing: ReturnType<typeof useShopClosing>
}

export interface ShopFormDialogProps {
  shop: ShopRow | undefined
  isOpen: boolean
  reload: ReloadShopDetails
  onClose: () => void
}

export interface ShopSaveParts {
  shop: ShopRow | undefined
  reload: ReloadShopDetails
  onSaved: () => void
}
