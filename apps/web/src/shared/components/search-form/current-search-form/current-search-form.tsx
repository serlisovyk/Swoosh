'use client'

import { useSearchParams } from 'next/navigation'
import type { SearchFormProps } from '@/shared/types'
import { PlainSearchForm } from '../plain-search-form'

export function CurrentSearchForm(props: SearchFormProps) {
  const searchParams = useSearchParams()

  const search = searchParams.get('search') ?? ''

  return <PlainSearchForm {...props} search={search} />
}
