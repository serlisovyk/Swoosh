import { ErrorLink } from '@apollo/client/link/error'
import { OperationTypeNode } from 'graphql'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { CurrentUserDocument } from '@/shared/graphql/generated'
import {
  hasUnsavedWork,
  SESSION_ENDED_UNSAVED_MESSAGE,
} from '@/shared/unsaved-work'
import { toApiFailure } from '../utils'

export function createUnauthorizedLink(onSessionEnd: () => void) {
  return new ErrorLink(({ error, operation: { client, operationType } }) => {
    const { code } = toApiFailure(error)

    if (code !== API_FAILURE_CODE.UNAUTHORIZED) return

    const isSignedIn = client.readQuery({ query: CurrentUserDocument }) !== null

    if (!isSignedIn) return

    if (hasUnsavedWork()) {
      const isAskedByPerson = operationType === OperationTypeNode.MUTATION

      if (isAskedByPerson) toast.error(SESSION_ENDED_UNSAVED_MESSAGE)

      return
    }

    toast.error('Your session has ended. Sign in again.')
    void client.clearStore().then(onSessionEnd)
  })
}
