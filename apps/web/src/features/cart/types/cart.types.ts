import type { CartFieldsFragment } from '@/shared/graphql/generated'

export type Cart = CartFieldsFragment

export type CartLine = Cart['items'][number]
