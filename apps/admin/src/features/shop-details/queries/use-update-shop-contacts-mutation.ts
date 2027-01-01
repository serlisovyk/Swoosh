import { useMutation } from '@apollo/client/react'
import {
  UpdateShopContactsDocument,
  type ShopContactsInput,
} from '@/shared/graphql/generated'

export function useUpdateShopContactsMutation() {
  const [sendChange] = useMutation(UpdateShopContactsDocument)

  async function updateShopContacts(input: ShopContactsInput) {
    const { data } = await sendChange({ variables: { input } })

    return data?.updateShopContacts
  }

  return { updateShopContacts }
}
