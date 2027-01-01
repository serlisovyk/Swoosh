import { useState } from 'react'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import type { NoteAnswer, NoteChange, NoteSender } from '../types'

export function useNoteSave({
  onSend,
  onReadVersion,
  readFailure,
}: NoteSender) {
  const [isSaving, setIsSaving] = useState(false)

  async function readTheirNote(): Promise<NoteAnswer | undefined> {
    try {
      const version = await onReadVersion()

      if (version === undefined) return

      return { version, isSaved: false }
    } catch (error) {
      toast.error(toApiFailure(error).message)
    }
  }

  async function sendNote(change: NoteChange): Promise<NoteAnswer | undefined> {
    try {
      const version = await onSend(change)

      toast.success('The note is saved')

      if (version === undefined) return

      return { version, isSaved: true }
    } catch (error) {
      const { fields, message } = toApiFailure(error)

      if (fields?.version === FIELD_ERROR_CODE.CHANGED) return readTheirNote()

      toast.error(readFailure?.(error) ?? message)
    }
  }

  async function saveNote(change: NoteChange) {
    setIsSaving(true)

    const answer = await sendNote(change)

    setIsSaving(false)

    return answer
  }

  return { saveNote, isSaving }
}
