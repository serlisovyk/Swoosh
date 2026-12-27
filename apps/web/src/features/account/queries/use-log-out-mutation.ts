import { useMutation } from '@apollo/client/react'
import { endSession, showFailure, toApiFailure } from '@/shared/apollo'
import { LogOutDocument } from '@/shared/graphql/generated'

export function useLogOutMutation() {
  const [logOut, { client, loading }] = useMutation(LogOutDocument, {
    onCompleted: () => void endSession(client),
    onError: (error) => showFailure(toApiFailure(error)),
  })

  return { logOut, isLoggingOut: loading }
}
