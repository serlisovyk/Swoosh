import { useRef } from 'react'
import { Page } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import { RecordPending, RecordView } from '@/shared/record'
import { useProduct } from '../../hooks'
import type { ProductViewProps } from '../../types'
import { ProductEditor } from '../product-editor'
import { ProductNotFound } from '../product-not-found'

export function ProductView({ id }: ProductViewProps) {
  const viewRef = useRef<HTMLDivElement>(null)

  const { base, product, setBase, isNotFound, errorMessage, retry } =
    useProduct(id)

  async function handleRetry() {
    viewRef.current?.focus()
    await retry()
  }

  if (isNotFound) {
    return <ProductNotFound />
  }

  return (
    <RecordView
      ref={viewRef}
      listPath={ROUTES.PRODUCTS}
      label="Back to products"
    >
      {base && product && (
        <Page heading={product.name}>
          <ProductEditor base={base} product={product} onBaseChange={setBase} />
        </Page>
      )}
      {!base && (
        <RecordPending
          heading="Product"
          errorMessage={errorMessage}
          onRetry={handleRetry}
        />
      )}
    </RecordView>
  )
}
