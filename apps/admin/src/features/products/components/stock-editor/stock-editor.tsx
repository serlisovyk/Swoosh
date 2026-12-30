import { useEffect, useId, useRef, type SubmitEvent } from 'react'
import { Button } from '@swoosh/ui'
import { useIsGuest } from '@/shared/session'
import { useStockDraft, useStockSave } from '../../hooks'
import { toEditorId } from '../../utils'
import { LIST_STOCK_HINT } from '../../constants'
import type { StockEditorProps } from '../../types'
import { StockColorGroup } from './stock-color-group'
import styles from './stock-editor.module.css'

export function StockEditor({
  product,
  hint = LIST_STOCK_HINT,
  isSaving,
  onSavingChange,
  onUnsavedChange,
}: StockEditorProps) {
  const { id, name, colors } = product

  const formRef = useRef<HTMLFormElement>(null)
  const saveRef = useRef<HTMLButtonElement>(null)
  const reasonId = useId()
  const isGuest = useIsGuest()

  const draft = useStockDraft()

  const { hasChanges, save } = useStockSave(product, draft, {
    isSaving,
    onSavingChange,
  })

  useEffect(() => onUnsavedChange?.(hasChanges), [hasChanges, onUnsavedChange])

  const hasSizes = colors.some((color) => color.sizes.length > 0)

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

  return (
    <form
      ref={formRef}
      id={toEditorId(id)}
      aria-label={`Stock of ${name}`}
      tabIndex={-1}
      className={styles.editor}
      onSubmit={(event) => void handleSubmit(event)}
    >
      {!hasSizes && <p>No sizes</p>}
      {hasSizes && (
        <>
          <p className={styles.hint}>{hint}</p>
          <div className={styles.colors}>
            {colors.map((color) => (
              <StockColorGroup
                key={color.id}
                color={color}
                draft={draft}
                isGuest={isGuest}
                isSaving={isSaving}
              />
            ))}
          </div>
          {isGuest && <p id={reasonId}>A guest can not change the stock.</p>}
          <Button
            ref={saveRef}
            type="submit"
            variant="outline"
            className={styles.save}
            disabled={isGuest || !hasChanges}
            isLoading={isSaving}
            aria-describedby={isGuest ? reasonId : undefined}
          >
            Save stock
          </Button>
        </>
      )}
    </form>
  )
}
