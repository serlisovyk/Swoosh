import { useApolloClient } from '@apollo/client/react'
import {
  NewsletterSubscriptionsCsvDocument,
  type CsvSeparator,
} from '@/shared/graphql/generated'

export function useLoadSubscribersCsv() {
  const client = useApolloClient()

  async function loadSubscribersCsv(separator: CsvSeparator) {
    const { data } = await client.query({
      query: NewsletterSubscriptionsCsvDocument,
      variables: { separator },
      fetchPolicy: 'no-cache',
    })

    return data?.newsletterSubscriptionsCsv
  }

  return { loadSubscribersCsv }
}
