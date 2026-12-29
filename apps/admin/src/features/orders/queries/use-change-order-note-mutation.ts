import { useApolloClient, useMutation } from '@apollo/client/react'
import {
  AdminOrderDocument,
  ChangeOrderNoteDocument,
  type OrderNoteInput,
} from '@/shared/graphql/generated'

export function useChangeOrderNoteMutation(id: string) {
  const client = useApolloClient()
  const [sendChange] = useMutation(ChangeOrderNoteDocument)

  async function changeOrderNote(input: OrderNoteInput) {
    const { data } = await sendChange({ variables: { id, input } })

    return data?.changeOrderNote.noteVersion
  }

  async function readNoteVersion() {
    const { data } = await client.query({
      query: AdminOrderDocument,
      variables: { id },
      fetchPolicy: 'network-only',
    })

    return data?.adminOrder.noteVersion
  }

  return { changeOrderNote, readNoteVersion }
}
