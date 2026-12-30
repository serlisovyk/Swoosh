import { useRef } from 'react'
import { useProductSaving } from '../../hooks/use-product-saving'
import { useQuestion } from '../../hooks/use-question'
import { useTakeOffSale } from '../../hooks/use-take-off-sale'
import { toProductState } from '../../utils/product-state'
import { toFormValues } from '../../utils/product-values'
import { PRODUCT_STATE, STATE_BUTTONS } from '../../constants'
import type { ProductDetails, ProductEditorProps } from '../../types'
import { ProductForm } from '../product-form'
import { ProductNotes, ProductStateLine, TakeOffButton } from '../product-panel'
import { ProductStock } from '../product-stock'
import { PublishQuestion } from '../publish-question'

export function ProductEditor({
  base,
  product,
  onBaseChange,
}: ProductEditorProps) {
  const stateRef = useRef<HTMLParagraphElement>(null)

  const state = toProductState(product)
  const question = useQuestion()

  function focusStateIfLost() {
    if (document.activeElement === document.body) stateRef.current?.focus()
  }

  function handleSaved(saved: ProductDetails, isPublished: boolean) {
    onBaseChange(saved)

    if (isPublished) queueMicrotask(focusStateIfLost)
  }

  function handleTakenOff(saved: ProductDetails) {
    const isNext = saved.version === base.version + 1

    if (isNext) onBaseChange(saved)

    queueMicrotask(focusStateIfLost)
  }

  const { isSaving, save } = useProductSaving(base, question.ask, handleSaved)
  const { isTakingOff, takeOff } = useTakeOffSale(base, handleTakenOff)

  const panel = {
    state: <ProductStateLine ref={stateRef} product={product} />,
    afterSubmit: (
      <>
        {state === PRODUCT_STATE.ON_SALE && (
          <TakeOffButton
            isTakingOff={isTakingOff}
            isDisabled={isSaving}
            onClick={() => void takeOff()}
          />
        )}
      </>
    ),
    notes: <ProductNotes product={product} />,
  }

  return (
    <>
      <ProductForm
        {...STATE_BUTTONS[state]}
        product={product}
        defaultValues={toFormValues(base)}
        panel={panel}
        stock={<ProductStock product={product} />}
        isBusy={isTakingOff}
        onSubmit={save}
      />
      <PublishQuestion isOpen={question.isAsking} onAnswer={question.reply} />
    </>
  )
}
