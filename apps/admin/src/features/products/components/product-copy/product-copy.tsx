import { useRef } from 'react'
import { Page } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import { RecordPending, RecordView } from '@/shared/record'
import { useProduct } from '../../hooks'
import type { ProductViewProps } from '../../types'
import { ProductCreation } from '../product-creation'
import { ProductNotFound } from '../product-not-found'

export function ProductCopy({ id }: ProductViewProps) {
  const viewRef = useRef<HTMLDivElement>(null)

  const { base, isNotFound, errorMessage, retry } = useProduct(id)

  async function handleRetry() {
    viewRef.current?.focus()
    await retry()
  }

  if (isNotFound) {
    return <ProductNotFound />
  }

  if (base) {
    return (
      <Page heading="New product">
        <ProductCreation source={base} />
      </Page>
    )
  }

  return (
    <RecordView
      ref={viewRef}
      listPath={ROUTES.PRODUCTS}
      label="Back to products"
    >
      <RecordPending
        heading="New product"
        errorMessage={errorMessage}
        onRetry={handleRetry}
      />
    </RecordView>
  )
}
