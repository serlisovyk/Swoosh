import { API_FAILURE_CODE } from '@swoosh/shared'
import { toApiFailure } from '@/shared/apollo'
import { StaffNote } from '@/shared/staff-note'
import { useChangeLeadNoteMutation } from '../../../../../queries'
import { LEAD_KINDS } from '../../../../../constants'
import type { LeadPartProps } from '../../../../../types'

export function LeadNote({ kind, lead }: LeadPartProps) {
  const { id, note, noteVersion } = lead

  const { changeLeadNote, readNoteVersion } = useChangeLeadNoteMutation({
    kind,
    id,
  })

  const { noun } = LEAD_KINDS[kind]

  function readFailure(error: unknown) {
    const { code } = toApiFailure(error)

    if (code !== API_FAILURE_CODE.NOT_FOUND) return

    return `The ${noun} has been deleted meanwhile, so the note was not saved`
  }

  return (
    <StaffNote
      note={note}
      noteVersion={noteVersion}
      hint="The sender does not see it"
      onSend={changeLeadNote}
      onReadVersion={readNoteVersion}
      readFailure={readFailure}
    />
  )
}
