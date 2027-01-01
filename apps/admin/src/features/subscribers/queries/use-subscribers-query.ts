import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { NewsletterSubscriptionsDocument } from '@/shared/graphql/generated'
import { SUBSCRIBERS_PAGE_SIZE } from '../constants'

export function useSubscribersQuery(search: string, page: number) {
  const input = {
    page,
    pageSize: SUBSCRIBERS_PAGE_SIZE,
    ...(search && { search }),
  }

  const { data, previousData, loading, error, refetch } = useQuery(
    NewsletterSubscriptionsDocument,
    { fetchPolicy: 'cache-and-network', variables: { input } },
  )

  const shownData = error ? undefined : (data ?? previousData)
  const errorMessage = error && toApiFailure(error).message

  async function reload() {
    await refetch().catch(() => {})
  }

  return {
    subscribersPage: shownData?.newsletterSubscriptions,
    wholeList: shownData?.wholeList,
    isLoading: loading,
    errorMessage,
    reload,
  }
}
