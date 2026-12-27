import type { Metadata } from 'next'
import { CartScreen } from '@/features/cart'
import { HIDDEN_PAGE_METADATA } from '@/shared/config'

export const metadata: Metadata = {
  ...HIDDEN_PAGE_METADATA,
  title: 'Shopping cart',
}

export default function CartPage() {
  return <CartScreen />
}
