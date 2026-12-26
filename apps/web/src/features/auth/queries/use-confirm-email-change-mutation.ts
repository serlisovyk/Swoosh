import { useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  ConfirmEmailChangeDocument,
  CurrentUserDocument,
} from '@/shared/graphql/generated'

export function useConfirmEmailChangeMutation() {
  const [sendConfirmation, { loading }] = useMutation(
    ConfirmEmailChangeDocument,
    { refetchQueries: [CurrentUserDocument] },
  )

  async function confirmEmailChange(token: string) {
    try {
      await sendConfirmation({ variables: { input: { token } } })
    } catch (error) {
      return toApiFailure(error)
    }
  }

  return { confirmEmailChange, isConfirming: loading }
}
