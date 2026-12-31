import { useState } from 'react'
import { flushSync } from 'react-dom'
import { useOpen } from '@swoosh/ui'
import { applyTextEdit, readSelection, toImageMarkdown } from '../utils'
import type { AddedPhoto } from '../types'

export function usePhotoDialog(onAdd: (photo: AddedPhoto) => void) {
  const { isOpen, open, close } = useOpen()

  const [textarea, setTextarea] = useState<HTMLTextAreaElement>()
  const [isSending, setIsSending] = useState(false)

  function openFor(chosen: HTMLTextAreaElement) {
    setTextarea(chosen)
    open()
  }

  function cancel() {
    if (!isSending) close()
  }

  function insert(photo: AddedPhoto) {
    flushSync(() => {
      onAdd(photo)
      close()
    })

    if (!textarea) return

    const { start, end } = readSelection(textarea)
    const markdown = toImageMarkdown(photo)

    applyTextEdit(textarea, {
      start,
      end,
      insert: markdown,
      selectionStart: start + markdown.length,
      selectionEnd: start + markdown.length,
    })
  }

  return { isOpen, openFor, close, cancel, insert, isSending, setIsSending }
}
