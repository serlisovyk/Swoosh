import { useState } from 'react'
import { flushSync } from 'react-dom'
import { toast } from '@swoosh/ui'
import { useUpdateProductMutation } from '../queries'
import {
  forgetRemovedColors,
  toProductChanges,
  toSavedValues,
} from '../utils/product-values'
import {
  NO_CHANGES_MESSAGE,
  PRODUCT_ACTION,
  PRODUCT_SAVED_MESSAGE,
  PUBLISHED_MESSAGE,
} from '../constants'
import type {
  ProductConflict,
  ProductDetails,
  ProductFormValues,
} from '../types'
import { useSavingRefusal } from './use-saving-refusal'

export function useProductSaving(
  base: ProductDetails,
  conflict: ProductConflict,
  ask: () => Promise<boolean>,
  onSaved: (product: ProductDetails) => void,
) {
  const [isSaving, setIsSaving] = useState(false)

  const { updateProduct } = useUpdateProductMutation()
  const { refuse } = useSavingRefusal(base.id, conflict)

  const hasPhoto = base.photos.some(({ sizes }) => sizes.length > 0)

  async function send(
    values: ProductFormValues,
    isPublishing: boolean,
    isOverwriting: boolean,
  ) {
    const changes = toProductChanges(values, base)
    const state = isPublishing ? { isWithdrawn: false } : {}

    try {
      const newest = isOverwriting ? await conflict.loadNewest() : undefined

      const sent = newest ? forgetRemovedColors(changes, newest) : changes

      const saved = await updateProduct(base.id, {
        ...sent,
        ...state,
        version: (newest ?? base).version,
      })

      if (!saved) return

      flushSync(() => {
        conflict.close()
        onSaved(saved)
      })
      toast.success(isPublishing ? PUBLISHED_MESSAGE : PRODUCT_SAVED_MESSAGE)

      return { savedValues: toSavedValues(saved, values) }
    } catch (error) {
      return refuse(error, isPublishing)
    }
  }

  async function save(
    values: ProductFormValues,
    _captchaToken: string,
    action?: string,
  ) {
    const isOverwriting = action === PRODUCT_ACTION.OVERWRITE
    const isPublishing = isOverwriting
      ? Boolean(conflict.conflict?.isPublishing)
      : action === PRODUCT_ACTION.PUBLISH
    const hasChanges = Object.keys(toProductChanges(values, base)).length > 0

    if (!hasChanges && !isPublishing) {
      toast.success(NO_CHANGES_MESSAGE)
      return { savedValues: toSavedValues(base, values) }
    }

    if (isPublishing && !hasPhoto) {
      const isConfirmed = await ask()

      if (!isConfirmed) return
    }

    setIsSaving(true)

    const answer = await send(values, isPublishing, isOverwriting)

    setIsSaving(false)

    return answer
  }

  return { isSaving, save }
}
