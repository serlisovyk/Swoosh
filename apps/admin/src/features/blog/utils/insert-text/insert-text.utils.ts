import { TEXT_FIELD_NAME } from '../../constants'
import type { CreateTextEdit, TextEdit } from '../../types'

function insertKeepingUndo(insert: string): boolean {
  return (
    'execCommand' in document &&
    document.execCommand('insertText', false, insert)
  )
}

export function findTextarea({ form }: HTMLButtonElement) {
  const control = form?.elements.namedItem(TEXT_FIELD_NAME)

  if (control instanceof HTMLTextAreaElement) return control

  return
}

export function applyTextEdit(textarea: HTMLTextAreaElement, edit: TextEdit) {
  const { start, end, insert, selectionStart, selectionEnd } = edit

  textarea.focus()
  textarea.setSelectionRange(start, end)

  if (!insertKeepingUndo(insert)) {
    textarea.setRangeText(insert)
    textarea.dispatchEvent(new Event('input', { bubbles: true }))
  }

  textarea.setSelectionRange(selectionStart, selectionEnd)
}

export function readSelection({
  value,
  selectionStart,
  selectionEnd,
}: HTMLTextAreaElement) {
  return { text: value, start: selectionStart, end: selectionEnd }
}

export function applyTextTool(
  button: HTMLButtonElement,
  createEdit: CreateTextEdit,
) {
  const textarea = findTextarea(button)

  if (!textarea) return

  const edit = createEdit(readSelection(textarea))

  applyTextEdit(textarea, edit)
}
