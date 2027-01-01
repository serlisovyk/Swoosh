import { useState } from 'react'
import { UnsavedGuard } from '@/shared/components'
import { useProductCreation } from '../../hooks'
import { toCopyValues, toFormValues } from '../../utils'
import { STOCK_BEFORE_DRAFT_NOTE } from '../../constants'
import type { ProductCreationProps } from '../../types'
import { ProductForm } from '../product-form'
import { ProductNotes, ProductStateLine } from '../product-panel'
import { ProductPhotos } from '../product-photos'
import styles from './product-creation.module.css'

export function ProductCreation({ source }: ProductCreationProps) {
  const [isDirty, setIsDirty] = useState(false)
  const [isCreated, setIsCreated] = useState(false)

  const { create } = useProductCreation(() => setIsCreated(true))

  const defaultValues = source ? toCopyValues(source) : toFormValues()

  return (
    <>
      {source && (
        <p className={styles.note}>
          This is a copy of {source.name}. Give it a name of its own: the
          address follows it.
        </p>
      )}
      <ProductForm
        product={undefined}
        source={source}
        defaultValues={defaultValues}
        panel={{
          state: <ProductStateLine product={undefined} />,
          afterSubmit: null,
          notes: <ProductNotes product={undefined} />,
        }}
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
