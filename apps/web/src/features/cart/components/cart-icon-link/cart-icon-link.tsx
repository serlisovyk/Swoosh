'use client'

import { CartLink } from '@/shared/layout'
import { useCartRefreshOnUserChange } from '../../hooks'
import { useCartQuery } from '../../queries'
import { countPairs } from '../../utils'

export function CartIconLink() {
  const { cart } = useCartQuery()
  useCartRefreshOnUserChange()

  const pairCount = countPairs(cart?.items ?? [])

  return <CartLink pairCount={pairCount} />
}
