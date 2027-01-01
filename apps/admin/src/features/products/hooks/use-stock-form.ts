import { useEffect, useRef, type SubmitEvent } from 'react'
import type { StockedProduct, StockFormParts } from '../types'
import { useStockDraft } from './use-stock-draft'
import { useStockSave } from './use-stock-save'

export function useStockForm(
  product: StockedProduct,
  { isSaving, onSavingChange, onUnsavedChange }: StockFormParts,
) {
  const formRef = useRef<HTMLFormElement>(null)
  const saveRef = useRef<HTMLButtonElement>(null)

  const draft = useStockDraft()

  const { hasChanges, save } = useStockSave(product, draft, {
    isSaving,
    onSavingChange,
  })

  useEffect(() => onUnsavedChange?.(hasChanges), [hasChanges, onUnsavedChange])

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    const isAnswered = await save()

    if (!isAnswered) return

    const form = formRef.current
    const refusedField = form?.querySelector<HTMLInputElement>(
      '[aria-invalid="true"]',
    )

    if (refusedField) {
      refusedField.focus()
      return
    }

    const { activeElement, body } = document
    const isFocusLost =
      activeElement === saveRef.current || activeElement === body

    if (isFocusLost) form?.focus()
  }

  return { formRef, saveRef, draft, hasChanges, handleSubmit }
}
