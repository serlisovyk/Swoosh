import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Button } from '@swoosh/ui'
import { UnsavedGuard } from '@/shared/components'
import { useQuestion } from '@/shared/hooks'
import { useNewestVersion } from '../../hooks/use-newest-version'
import { useProductConflict } from '../../hooks/use-product-conflict'
import { useProductPhotos } from '../../hooks/use-product-photos'
import { useProductSaving } from '../../hooks/use-product-saving'
import { useTakeOffSale } from '../../hooks/use-take-off-sale'
import { toProductState } from '../../utils/product-state'
import { toFormValues } from '../../utils/product-values'
import { OVERWRITE_ACTION, PRODUCT_STATE, STATE_BUTTONS } from '../../constants'
import type { ProductDetails, ProductEditorProps } from '../../types'
import { ProductForm } from '../product-form'
import { ProductNotes, ProductStateLine, TakeOffButton } from '../product-panel'
import { ProductPhotos } from '../product-photos'
import { ProductStock } from '../product-stock'
import { PublishQuestion } from '../publish-question'

export function ProductEditor({
  base,
  product,
  onBaseChange,
}: ProductEditorProps) {
  const stateRef = useRef<HTMLParagraphElement>(null)

  const [isDirty, setIsDirty] = useState(false)
  const [hasStockChanges, setHasStockChanges] = useState(false)

  const photos = useProductPhotos(base, product)

  const state = toProductState(product)
  const question = useQuestion()

  function focusStateIfLost() {
    if (document.activeElement === document.body) stateRef.current?.focus()
  }

  function handleSaved(saved: ProductDetails) {
    photos.follow(base.photos, saved.photos)
    onBaseChange(saved)
    queueMicrotask(focusStateIfLost)
  }

  function handleTakenOff(saved: ProductDetails) {
    const isNext = saved.version === base.version + 1

    if (isNext) {
      photos.follow(base.photos, saved.photos)
      onBaseChange(saved)
    }

    queueMicrotask(focusStateIfLost)
  }

  function handleShown(newest: ProductDetails) {
    flushSync(() => {
      photos.reset(newest.photos)
      onBaseChange(newest)
    })
    stateRef.current?.focus()
  }

  const conflict = useProductConflict(base.id)
  const newestVersion = useNewestVersion(conflict, handleShown)

  const { isSaving, save } = useProductSaving(
    base,
    photos,
    conflict,
    question.ask,
    handleSaved,
  )
  const { isTakingOff, takeOff } = useTakeOffSale(base, handleTakenOff)

  const panel = {
    state: <ProductStateLine ref={stateRef} product={product} />,
    afterSubmit: (
      <>
        {conflict.conflict && (
          <Button
            variant="outline"
            isLoading={newestVersion.isReading}
            disabled={isSaving}
            onClick={() => void newestVersion.show()}
          >
            Show the new version
          </Button>
        )}
        {state === PRODUCT_STATE.ON_SALE && (
          <TakeOffButton
            isTakingOff={isTakingOff}
            isDisabled={isSaving || newestVersion.isReading}
            onClick={() => void takeOff()}
          />
        )}
      </>
    ),
    notes: <ProductNotes product={product} />,
  }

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
        panel={panel}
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
      <UnsavedGuard
        hasUnsaved={isDirty || hasStockChanges || photos.hasChanges}
      />
      <PublishQuestion isOpen={question.isAsking} onAnswer={question.reply} />
    </>
  )
}
