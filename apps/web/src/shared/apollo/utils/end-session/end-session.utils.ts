import type { ApolloClient } from '@apollo/client'
import { CurrentUserDocument } from '@/shared/graphql/generated'

export async function endSession(client: ApolloClient) {
  await client.clearStore()

  await client
    .refetchQueries({ include: [CurrentUserDocument] })
    .catch(() => {})
}
