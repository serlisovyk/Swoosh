import type { ComponentProps, PropsWithChildren } from 'react'
import type { Icon } from '@swoosh/ui'
import type {
  DeliveryQuery,
  ShopContactsQuery,
} from '@/shared/graphql/generated'

type Shop = NonNullable<DeliveryQuery['delivery']>['shops'][number]

export type ShopContactsData = ShopContactsQuery['shopContacts']

export interface ShopProps {
  shop: Shop
}

export interface ShopPanelProps extends ShopProps {
  contacts: ShopContactsData | undefined
}

export interface ContactDetailsProps extends PropsWithChildren {
  contacts: ShopContactsData | undefined
}

export interface ContactLinksProps {
  contacts: ShopContactsData
}

export interface ShopsUnavailableProps {
  contacts: ShopContactsData | undefined
}

export interface ContactItemProps extends PropsWithChildren {
  icon: ComponentProps<typeof Icon>['name']
  title: string
}

export interface ContactFormProps {
  onSent: () => void
}

export interface WriteToUsProps {
  hasPhone?: boolean
}

export interface DirectContactsProps {
  hasPhone: boolean
}
