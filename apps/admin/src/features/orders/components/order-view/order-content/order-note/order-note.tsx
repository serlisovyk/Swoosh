import { useId, useRef } from 'react'
import { STAFF_NOTE_MAX_LENGTH } from '@swoosh/shared'
import { Button, Textarea } from '@swoosh/ui'
import { useOrderNote } from '../../../../hooks'
import type { OrderNoteProps } from '../../../../types'
import styles from './order-note.module.css'

export function OrderNote({ order }: OrderNoteProps) {
  const noteRef = useRef<HTMLDivElement>(null)
  const hintId = useId()
  const { text, isChanged, isSaving, isReplaced, type, save } =
    useOrderNote(order)

  const { note } = order

  async function handleSave(button: HTMLButtonElement) {
    const isSaved = await save()

    const { activeElement, body } = document
    const isFocusLeft = activeElement === button || activeElement === body

    if (isSaved && isFocusLeft) noteRef.current?.focus()
  }

  return (
    <div ref={noteRef} tabIndex={-1} className={styles.note}>
      <output aria-label="Changes of the note">
        {isReplaced && (
          <span className={styles.theirs}>
            <span className={styles.warning}>
              Someone changed the note while you were writing
            </span>
            <span className={styles.text}>
              {note ?? 'The note was removed'}
            </span>
          </span>
        )}
      </output>
      <Textarea
        label="Note of the staff"
        value={text}
        maxLength={STAFF_NOTE_MAX_LENGTH}
        aria-describedby={hintId}
        onChange={(event) => type(event.target.value)}
      />
      <div className={styles.actions}>
        <p id={hintId} className={styles.hint}>
          Buyers do not see it
        </p>
        <Button
          variant="outline"
          disabled={!isChanged}
          isLoading={isSaving}
          onClick={(event) => void handleSave(event.currentTarget)}
        >
          Save
        </Button>
      </div>
    </div>
  )
}
