import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { CurrentUserDocument } from '@/shared/graphql/generated'

export function useCurrentUserQuery() {
  const { data, error, refetch } = useQuery(CurrentUserDocument, { ssr: false })

  const failure = error && toApiFailure(error)

  async function retry() {
    await refetch().catch(() => {})
  }

  return { user: data?.me, failure, retry }
}
