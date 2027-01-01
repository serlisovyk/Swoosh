import { ErrorLink } from '@apollo/client/link/error'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { CurrentUserDocument } from '@/shared/graphql/generated'
import { endSession, toApiFailure } from '../utils'

export function createUnauthorizedLink() {
  return new ErrorLink(({ error, operation: { client } }) => {
    const { code } = toApiFailure(error)

    if (code !== API_FAILURE_CODE.UNAUTHORIZED) return

    const currentUser = client.readQuery({ query: CurrentUserDocument })

    const isSignedIn = currentUser !== null

    if (!isSignedIn) return

    toast.error('Your session has ended. Sign in again.')
    void endSession(client)
  })
}
