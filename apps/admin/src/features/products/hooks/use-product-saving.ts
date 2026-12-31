import { useState } from 'react'
import { flushSync } from 'react-dom'
import { toast } from '@swoosh/ui'
import { OVERWRITE_ACTION } from '@/shared/conflict'
import { NO_CHANGES_MESSAGE } from '@/shared/constants'
import type { PhotoList } from '@/shared/photos'
import { useUpdateProductMutation } from '../queries'
import { forgetRemovedColors, toProductChanges, toSavedValues } from '../utils'
import {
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
  photos: PhotoList,
  conflict: ProductConflict,
  ask: () => Promise<boolean>,
  onSaved: (product: ProductDetails) => void,
) {
  const [isSaving, setIsSaving] = useState(false)

  const { updateProduct } = useUpdateProductMutation()
  const { refuse } = useSavingRefusal(base.id, conflict)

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
        ...photos.toChanges(),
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
      const isShownAtPhotos = photos.takeRefusal(error)

      if (isShownAtPhotos) return

      return refuse(error, isPublishing)
    }
  }

  async function save(
    values: ProductFormValues,
    _captchaToken: string,
    action?: string,
  ) {
    const isOverwriting = action === OVERWRITE_ACTION.value
    const isPublishing = isOverwriting
      ? Boolean(conflict.conflict?.isPublishing)
      : action === PRODUCT_ACTION.PUBLISH
    const hasFieldChanges =
      Object.keys(toProductChanges(values, base)).length > 0
    const hasChanges = hasFieldChanges || photos.hasChanges

    if (!hasChanges && !isPublishing) {
      toast.success(NO_CHANGES_MESSAGE)
      return { savedValues: toSavedValues(base, values) }
    }

    const isPhotoListReady = photos.check()

    if (!isPhotoListReady) return

    if (isPublishing && !photos.hasShowable) {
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
