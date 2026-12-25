'use client'

import { useQuery } from '@apollo/client/react'
import { Spinner } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { CategoriesDocument } from '@/shared/graphql/generated'
import { CategoryList } from '../category-list'

export function BrowserCategories() {
  const { data, error } = useQuery(CategoriesDocument)

  if (error) return <p role="alert">{toApiFailure(error).message}</p>

  if (!data) return <Spinner />

  return <CategoryList categories={data.categories} />
}
