import { useState } from 'react'
import { useApolloClient, useMutation } from '@apollo/client/react'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import {
  AdminOrderDocument,
  ChangeOrderNoteDocument,
  type OrderNoteInput,
} from '@/shared/graphql/generated'
import type { NoteAnswer } from '../types'

export function useChangeOrderNoteMutation(id: string) {
  const client = useApolloClient()
  const [sendChange] = useMutation(ChangeOrderNoteDocument)

  const [isSaving, setIsSaving] = useState(false)

  async function readTheirNote(): Promise<NoteAnswer | undefined> {
    try {
      const { data } = await client.query({
        query: AdminOrderDocument,
        variables: { id },
        fetchPolicy: 'network-only',
      })

      return data && { version: data.adminOrder.noteVersion, isSaved: false }
    } catch (error) {
      toast.error(toApiFailure(error).message)
    }
  }

  async function sendNote(
    input: OrderNoteInput,
  ): Promise<NoteAnswer | undefined> {
    try {
      const { data } = await sendChange({ variables: { id, input } })

      toast.success('The note is saved')

      return (
        data && { version: data.changeOrderNote.noteVersion, isSaved: true }
      )
    } catch (error) {
      const { fields, message } = toApiFailure(error)

      if (fields?.version === FIELD_ERROR_CODE.CHANGED) return readTheirNote()

      toast.error(message)
    }
  }

  async function changeOrderNote(input: OrderNoteInput) {
    setIsSaving(true)
    const answer = await sendNote(input)
    setIsSaving(false)

    return answer
  }

  return { changeOrderNote, isSaving }
}
