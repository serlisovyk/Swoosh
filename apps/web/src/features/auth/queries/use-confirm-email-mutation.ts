import { useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  ConfirmEmailDocument,
  CurrentUserDocument,
} from '@/shared/graphql/generated'

export function useConfirmEmailMutation() {
  const [sendConfirmation, { loading }] = useMutation(ConfirmEmailDocument, {
    refetchQueries: [CurrentUserDocument],
  })

  async function confirmEmail(token: string) {
    try {
      await sendConfirmation({ variables: { input: { token } } })
    } catch (error) {
      return toApiFailure(error)
    }
  }

  return { confirmEmail, isConfirming: loading }
}
