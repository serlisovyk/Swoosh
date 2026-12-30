import { useState } from 'react'
import { readRecordFailure } from '@/shared/record'
import { useAdminProductQuery } from '../queries'
import type { ProductDetails } from '../types'

export function useProduct(id: string) {
  const { product: read, error, retry } = useAdminProductQuery(id)

  const [base, setBase] = useState<ProductDetails>()

  if (!base && read) setBase(read)

  const failure = readRecordFailure(error)

  return { base, product: read ?? base, setBase, retry, ...failure }
}
