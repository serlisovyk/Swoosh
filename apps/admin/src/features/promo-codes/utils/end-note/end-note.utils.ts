import { ENDS_FORMAT, PASSED_END_WARNING } from '../../constants'
import type { EndNoteText } from '../../types'

export function toEndNote(
  expiresAt: string,
  now = new Date(),
): EndNoteText | undefined {
  const end = new Date(expiresAt)

  if (Number.isNaN(end.getTime())) return

  if (end <= now) return { text: PASSED_END_WARNING, isPassed: true }

  const text = `Ends on ${ENDS_FORMAT.format(end)}, your time.`

  return { text, isPassed: false }
}
