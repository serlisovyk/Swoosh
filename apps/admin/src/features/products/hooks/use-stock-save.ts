import { flushSync } from 'react-dom'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { useChangeStockMutation, useLoadProductStock } from '../queries'
import { readStockRefusal, toStockChanges } from '../utils'
import {
  NOT_ENOUGH_MESSAGE,
  SIZE_GONE_MESSAGE,
  STOCK_SAVED_MESSAGE,
} from '../constants'
import type { ProductRow, SavingParts, StockDraftControls } from '../types'

export function useStockSave(
  product: ProductRow,
  draft: StockDraftControls,
  { isSaving, onSavingChange }: SavingParts,
) {
  const { id, slug, colors } = product

  const { changeStock } = useChangeStockMutation()
  const { loadProductStock } = useLoadProductStock()

  const changes = toStockChanges(colors, draft.texts)

  async function explain(error: unknown) {
    const { fields, message } = toApiFailure(error)

    const refusal = readStockRefusal(fields ?? {}, changes)
    const { shortSizeIds, hasGoneSize } = refusal

    if (!hasGoneSize && shortSizeIds.length === 0) {
      toast.error(message)
      return false
    }

    const isRead = await loadProductStock(slug)

    flushSync(() => draft.markShort(isRead ? shortSizeIds : []))
    toast.error(hasGoneSize ? SIZE_GONE_MESSAGE : NOT_ENOUGH_MESSAGE)

    return true
  }

  async function save(): Promise<boolean> {
    if (isSaving || changes.length === 0) return false

    onSavingChange(id, true)

    try {
      await changeStock(changes)
    } catch (error) {
      const isRefused = await explain(error)

      onSavingChange(id, false)

      return isRefused
    }

    flushSync(() => {
      draft.clear()
      onSavingChange(id, false)
    })
    toast.success(STOCK_SAVED_MESSAGE)

    return true
  }

  return { hasChanges: changes.length > 0, save }
}
