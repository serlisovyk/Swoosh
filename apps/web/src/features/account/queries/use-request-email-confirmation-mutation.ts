import { useMutation } from '@apollo/client/react'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { RequestEmailConfirmationDocument } from '@/shared/graphql/generated'

export function useRequestEmailConfirmationMutation() {
  const [requestEmailConfirmation, { loading }] = useMutation(
    RequestEmailConfirmationDocument,
    {
      onCompleted: () =>
        toast.success('We sent the letter. Open the link in it to confirm.'),
      onError: (error) => toast.error(toApiFailure(error).message),
    },
  )

  return { requestEmailConfirmation, isRequesting: loading }
}
