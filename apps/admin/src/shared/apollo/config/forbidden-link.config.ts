import type { ApolloClient } from '@apollo/client'
import { ErrorLink } from '@apollo/client/link/error'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { CurrentUserDocument } from '@/shared/graphql/generated'
import { toApiFailure } from '../utils'

export function createForbiddenLink(onRoleChange: () => void) {
  let isAsking = false

  async function compareRoles(client: ApolloClient, knownRole: string) {
    const { data } = await client.query({
      query: CurrentUserDocument,
      fetchPolicy: 'no-cache',
    })

    if (!data || data.me.role === knownRole) return

    await client.clearStore()
    onRoleChange()
  }

  return new ErrorLink(({ error, operation: { client } }) => {
    const { code } = toApiFailure(error)

    if (code !== API_FAILURE_CODE.FORBIDDEN || isAsking) return

    const knownRole = client.readQuery({ query: CurrentUserDocument })?.me.role

    if (!knownRole) return

    isAsking = true

    void compareRoles(client, knownRole)
      .catch(() => {})
      .finally(() => {
        isAsking = false
      })
  })
}
