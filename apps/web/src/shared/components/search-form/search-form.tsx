import { Suspense } from 'react'
import type { SearchFormProps } from '@/shared/types'
import { CurrentSearchForm } from './current-search-form'
import { PlainSearchForm } from './plain-search-form'

export function SearchForm(props: SearchFormProps) {
  return (
    <Suspense fallback={<PlainSearchForm {...props} />}>
      <CurrentSearchForm {...props} />
    </Suspense>
  )
}
