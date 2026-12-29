import { StaffNote } from '@/shared/staff-note'
import { useChangeOrderNoteMutation } from '../../../../queries'
import type { OrderNoteProps } from '../../../../types'

export function OrderNote({ order }: OrderNoteProps) {
  const { id, note, noteVersion } = order
  const { changeOrderNote, readNoteVersion } = useChangeOrderNoteMutation(id)

  return (
    <StaffNote
      note={note}
      noteVersion={noteVersion}
      hint="Buyers do not see it"
      onSend={changeOrderNote}
      onReadVersion={readNoteVersion}
    />
  )
}
