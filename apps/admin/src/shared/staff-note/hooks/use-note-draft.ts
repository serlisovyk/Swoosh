import { useState } from 'react'
import type { NoteDraft, StaffNoteProps } from '../types'
import { useNoteSave } from './use-note-save'

export function useNoteDraft({
  note,
  noteVersion,
  ...sender
}: Omit<StaffNoteProps, 'hint'>) {
  const { saveNote, isSaving } = useNoteSave(sender)

  const [draft, setDraft] = useState<NoteDraft>()
  const [isReplaced, setIsReplaced] = useState(false)

  const savedText = note ?? ''
  const text = draft?.text ?? savedText
  const version = draft?.version ?? noteVersion
  const isChanged = text.trim() !== savedText

  function type(nextText: string) {
    const nextDraft = { text: nextText, version }

    const isUntouched = !isSaving && nextText === savedText

    setDraft(isUntouched ? undefined : nextDraft)
  }

  async function save() {
    const sentText = text.trim()
    const answer = await saveNote({ note: sentText || null, version })

    if (!answer) return false

    const { isSaved, version: nextVersion } = answer

    setIsReplaced(!isSaved)
    setDraft((current) => {
      if (isSaved && current?.text.trim() === sentText) return

      return current && { ...current, version: nextVersion }
    })

    return isSaved
  }

  return { text, isChanged, isSaving, isReplaced, type, save }
}
