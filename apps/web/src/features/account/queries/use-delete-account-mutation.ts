import { useMutation } from '@apollo/client/react'
import { toast } from '@swoosh/ui'
import { API_FAILURE_CODE, toApiFailure } from '@/shared/apollo'
import {
  DeleteAccountDocument,
  type DeleteAccountInput,
} from '@/shared/graphql/generated'
import { LAST_ADMIN_MESSAGE } from '../constants'

export function useDeleteAccountMutation() {
  const [sendDeletion, { data }] = useMutation(DeleteAccountDocument)

  const isDeleted = Boolean(data?.deleteAccount)

  async function deleteAccount(input: DeleteAccountInput) {
    try {
      await sendDeletion({ variables: { input } })
    } catch (error) {
      const failure = toApiFailure(error)

      if (failure.code !== API_FAILURE_CODE.CONFLICT) return failure

      return { ...failure, message: LAST_ADMIN_MESSAGE }
    }

    toast.success('Your account is deleted.')
  }

  return { deleteAccount, isDeleted }
}
