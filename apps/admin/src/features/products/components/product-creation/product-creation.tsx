import { useState } from 'react'
import { UnsavedGuard } from '@/shared/components'
import { useProductCreation } from '../../hooks/use-product-creation'
import { toFormValues } from '../../utils/product-values'
import { STOCK_BEFORE_DRAFT_NOTE } from '../../constants'
import { ProductForm } from '../product-form'
import { ProductNotes, ProductStateLine } from '../product-panel'
import { ProductPhotos } from '../product-photos'
import styles from './product-creation.module.css'

export function ProductCreation() {
  const [isDirty, setIsDirty] = useState(false)
  const [isCreated, setIsCreated] = useState(false)

  const { create } = useProductCreation(() => setIsCreated(true))

  const panel = {
    state: <ProductStateLine product={undefined} />,
    afterSubmit: null,
    notes: <ProductNotes product={undefined} />,
  }

  return (
    <>
      <ProductForm
        product={undefined}
        defaultValues={toFormValues()}
        panel={panel}
        photos={<ProductPhotos list={undefined} />}
        stock={<p className={styles.note}>{STOCK_BEFORE_DRAFT_NOTE}</p>}
        submitLabel="Create draft"
        onDirtyChange={setIsDirty}
        onSubmit={create}
      />
      <UnsavedGuard hasUnsaved={isDirty && !isCreated} />
    </>
  )
}
