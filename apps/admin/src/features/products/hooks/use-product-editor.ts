import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useNewestVersion } from '@/shared/conflict'
import { useQuestion } from '@/shared/hooks'
import { toProductState } from '../utils'
import type { ProductDetails, ProductEditorProps } from '../types'
import { useProductConflict } from './use-product-conflict'
import { useProductPhotos } from './use-product-photos'
import { useProductSaving } from './use-product-saving'
import { useTakeOffSale } from './use-take-off-sale'

export function useProductEditor({
  base,
  product,
  onBaseChange,
}: ProductEditorProps) {
  const stateRef = useRef<HTMLParagraphElement>(null)

  const [isDirty, setIsDirty] = useState(false)
  const [hasStockChanges, setHasStockChanges] = useState(false)

  const photos = useProductPhotos(base, product)

  const hasUnsaved = isDirty || hasStockChanges || photos.hasChanges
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

  return {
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
  }
}
