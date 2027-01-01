import { UnsavedGuard } from '@/shared/components'
import { OVERWRITE_ACTION } from '@/shared/conflict'
import { useProductEditor } from '../../hooks'
import { toFormValues } from '../../utils'
import { STATE_BUTTONS } from '../../constants'
import type { ProductEditorProps } from '../../types'
import { ProductForm } from '../product-form'
import { ProductNotes, ProductStateLine } from '../product-panel'
import { ProductPhotos } from '../product-photos'
import { ProductStock } from '../product-stock'
import { PublishQuestion } from '../publish-question'
import { PanelActions } from './panel-actions'

export function ProductEditor(props: ProductEditorProps) {
  const { base, product } = props

  const {
    stateRef,
    photos,
    state,
    hasUnsaved,
    question,
    conflict,
    newestVersion,
    isSaving,
    isTakingOff,
    save,
    takeOff,
    setIsDirty,
    setHasStockChanges,
  } = useProductEditor(props)

  const buttons = STATE_BUTTONS[state]
  const overwriting = conflict.conflict ? [OVERWRITE_ACTION] : []

  return (
    <>
      <ProductForm
        {...buttons}
        formKey={newestVersion.formKey}
        submitActions={[...(buttons.submitActions ?? []), ...overwriting]}
        product={product}
        defaultValues={toFormValues(base)}
        panel={{
          state: <ProductStateLine ref={stateRef} product={product} />,
          afterSubmit: (
            <PanelActions
              productId={product.id}
              productState={state}
              hasUnsaved={hasUnsaved}
              hasConflict={Boolean(conflict.conflict)}
              isReading={newestVersion.isReading}
              isSaving={isSaving}
              isTakingOff={isTakingOff}
              onShowNewest={newestVersion.show}
              onTakeOff={takeOff}
            />
          ),
          notes: <ProductNotes product={product} />,
        }}
        photos={<ProductPhotos list={photos} />}
        stock={
          <ProductStock
            product={product}
            onUnsavedChange={setHasStockChanges}
          />
        }
        onDirtyChange={setIsDirty}
        isBusy={isTakingOff || newestVersion.isReading}
        onSubmit={save}
      />
      <UnsavedGuard hasUnsaved={hasUnsaved} />
      <PublishQuestion isOpen={question.isAsking} onAnswer={question.reply} />
    </>
  )
}
