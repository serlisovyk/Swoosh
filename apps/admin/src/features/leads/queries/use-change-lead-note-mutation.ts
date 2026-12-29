import { useApolloClient, useMutation } from '@apollo/client/react'
import type { RequestNoteInput } from '@/shared/graphql/generated'
import { LEAD_KINDS } from '../constants'
import type { LeadViewProps } from '../types'

export function useChangeLeadNoteMutation({ kind, id }: LeadViewProps) {
  const { document, noteDocument } = LEAD_KINDS[kind]
  const client = useApolloClient()
  const [sendNote] = useMutation(noteDocument)

  async function changeLeadNote(input: RequestNoteInput) {
    const { data } = await sendNote({ variables: { id, input } })

    return data?.lead.noteVersion
  }

  async function readNoteVersion() {
    const { data } = await client.query({
      query: document,
      variables: { id },
      fetchPolicy: 'network-only',
    })

    return data?.lead.noteVersion
  }

  return { changeLeadNote, readNoteVersion }
}
