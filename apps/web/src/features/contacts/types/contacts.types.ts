import type { ComponentProps, PropsWithChildren } from 'react'
import type { Icon } from '@swoosh/ui'
import type { DeliveryQuery } from '@/shared/graphql/generated'

type Shop = NonNullable<DeliveryQuery['delivery']>['shops'][number]

export interface ShopProps {
  shop: Shop
}

export interface ContactItemProps extends PropsWithChildren {
  icon: ComponentProps<typeof Icon>['name']
  title: string
}

export interface ContactFormProps {
  onSent: () => void
}
