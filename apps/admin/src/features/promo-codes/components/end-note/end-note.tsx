import { toEndNote } from '../../utils/end-note'
import type { EndNoteProps } from '../../types'

export function EndNote({ expiresAt }: EndNoteProps) {
  const note = toEndNote(expiresAt)

  if (!note) return

  return <p role={note.isPassed ? 'alert' : undefined}>{note.text}</p>
}
