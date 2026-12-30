import { useState } from 'react'
import { flushSync } from 'react-dom'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { useLoadProductStock, useUpdateProductMutation } from '../queries'
import { toFormRefusal } from '../utils/product-refusal'
import { toProductChanges, toSavedValues } from '../utils/product-values'
import {
  NO_CHANGES_MESSAGE,
  PRODUCT_ACTION,
  PRODUCT_SAVED_MESSAGE,
  PUBLISHED_MESSAGE,
} from '../constants'
import type { ProductDetails, ProductFormValues } from '../types'

export function useProductSaving(
  base: ProductDetails,
  ask: () => Promise<boolean>,
  onSaved: (product: ProductDetails, isPublished: boolean) => void,
) {
  const [isSaving, setIsSaving] = useState(false)

  const { updateProduct } = useUpdateProductMutation()
  const { loadProductStock } = useLoadProductStock()

  const hasPhoto = base.photos.some(({ sizes }) => sizes.length > 0)

  async function refuse(error: unknown) {
    const failure = toApiFailure(error)

    if (failure.fields?.colors === FIELD_ERROR_CODE.INVALID) {
      await loadProductStock(base.id)
    }

    return toFormRefusal(failure)
  }

  async function send(values: ProductFormValues, isPublishing: boolean) {
    const changes = toProductChanges(values, base)
    const state = isPublishing ? { isWithdrawn: false } : {}

    try {
      const saved = await updateProduct(base.id, {
        ...changes,
        ...state,
        version: base.version,
      })

      if (!saved) return

      flushSync(() => onSaved(saved, isPublishing))
      toast.success(isPublishing ? PUBLISHED_MESSAGE : PRODUCT_SAVED_MESSAGE)

      return { savedValues: toSavedValues(saved, values) }
    } catch (error) {
      return refuse(error)
    }
  }

  async function save(
    values: ProductFormValues,
    _captchaToken: string,
    action?: string,
  ) {
    const isPublishing = action === PRODUCT_ACTION.PUBLISH
    const hasChanges = Object.keys(toProductChanges(values, base)).length > 0

    if (!hasChanges && !isPublishing) {
      toast.success(NO_CHANGES_MESSAGE)
      return
    }

    if (isPublishing && !hasPhoto) {
      const isConfirmed = await ask()

      if (!isConfirmed) return
    }

    setIsSaving(true)

    const answer = await send(values, isPublishing)

    setIsSaving(false)

    return answer
  }

  return { isSaving, save }
}
