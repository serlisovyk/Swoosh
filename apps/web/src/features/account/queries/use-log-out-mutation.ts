import { useMutation } from '@apollo/client/react'
import { toast } from '@swoosh/ui'
import { endSession, toApiFailure } from '@/shared/apollo'
import { LogOutDocument } from '@/shared/graphql/generated'

export function useLogOutMutation() {
  const [logOut, { client, loading }] = useMutation(LogOutDocument, {
    onCompleted: () => void endSession(client),
    onError: (error) => toast.error(toApiFailure(error).message),
  })

  return { logOut, isLoggingOut: loading }
}
