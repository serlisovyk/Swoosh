import { useMutation } from '@apollo/client/react'
import { toast } from '@swoosh/ui'
import { showFailure, toApiFailure } from '@/shared/apollo'
import {
  MyAddressDocument,
  UpdateAddressDocument,
  type AddressInput,
} from '@/shared/graphql/generated'
import { EMPTY_ADDRESS } from '../constants'

export function useUpdateAddressMutation() {
  const [sendAddress, { loading }] = useMutation(UpdateAddressDocument, {
    update: (cache, { data }) => {
      if (!data) return

      const saved = { myAddress: data.updateAddress }

      cache.writeQuery({ query: MyAddressDocument, data: saved })
    },
  })

  async function sendInput(input: AddressInput) {
    try {
      await sendAddress({ variables: { input } })
    } catch (error) {
      return toApiFailure(error)
    }
  }

  async function saveAddress(input: AddressInput) {
    const failure = await sendInput(input)

    if (failure) return failure

    toast.success('Your address is saved.')
  }

  async function deleteAddress() {
    const failure = await sendInput(EMPTY_ADDRESS)

    if (failure) {
      showFailure(failure)

      return failure
    }

    toast.success('Your address is deleted.')
  }

  return { saveAddress, deleteAddress, isDeleting: loading }
}
