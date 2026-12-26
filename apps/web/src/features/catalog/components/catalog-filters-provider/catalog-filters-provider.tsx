'use client'

import { useRouter } from 'next/navigation'
import { useOptimistic, useTransition } from 'react'
import { CatalogFiltersContext } from '../../context'
import { getCatalogHref } from '../../utils'
import type { CatalogAddress, CatalogFiltersProviderProps } from '../../types'

export function CatalogFiltersProvider({
  address,
  children,
}: CatalogFiltersProviderProps) {
  const router = useRouter()

  const [isPending, startTransition] = useTransition()
  const [shownAddress, setShownAddress] = useOptimistic(address)

  function show(next: CatalogAddress) {
    startTransition(() => {
      setShownAddress(next)
      router.push(getCatalogHref(next), { scroll: false })
    })
  }

  return (
    <CatalogFiltersContext value={{ address: shownAddress, isPending, show }}>
      {children}
    </CatalogFiltersContext>
  )
}
