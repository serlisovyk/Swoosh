import { useState } from 'react'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { useOpen } from '@/shared/hooks'
import { useSendReviewMutation } from '../queries'
import { PHOTOS_NOT_SENT } from '../constants'
import type { ReviewValues, ReviewWindowProps } from '../types'
import { useReviewPhotos } from './use-review-photos'

export function useReviewWindow({
  productId,
  review,
  onClose,
  onFinish,
  onTaken,
}: ReviewWindowProps) {
  const [isChanged, setIsChanged] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [isSent, setIsSent] = useState(false)

  const { isOpen: isAsking, open: ask, close: keepWriting } = useOpen()

  const { sendReview } = useSendReviewMutation(productId)

  const {
    photos,
    refusals,
    uploadProgress,
    addPhotos,
    removePhoto,
    uploadPhotos,
  } = useReviewPhotos(productId, review)

  const markChanged = () => setIsChanged(true)

  function closeWindow() {
    if (!isChanged) onFinish()

    onClose()
  }

  function requestClose() {
    if (isSending) return

    if (isChanged && !isSent) {
      ask()

      return
    }

    closeWindow()
  }

  function discard() {
    keepWriting()
    onFinish()
    onClose()
  }

  function add(files: File[]) {
    markChanged()
    addPhotos(files)
  }

  function remove(key: string) {
    markChanged()
    removePhoto(key)
  }

  async function send({ rating, text }: ReviewValues) {
    setIsSending(true)

    const photoIds = await uploadPhotos()

    if (!photoIds) {
      setIsSending(false)

      return PHOTOS_NOT_SENT
    }

    const input = { rating: Number(rating), text, photoIds }
    const failure = await sendReview(input, review)

    if (failure?.fields?.productId === FIELD_ERROR_CODE.TAKEN) {
      await onTaken()

      return
    }

    setIsSending(false)

    if (!failure) {
      setIsSent(true)
      onFinish()
    }

    return failure
  }

  return {
    photos,
    refusals,
    uploadProgress,
    isAsking,
    isSending,
    isSent,
    markChanged,
    closeWindow,
    requestClose,
    keepWriting,
    discard,
    add,
    remove,
    send,
  }
}
