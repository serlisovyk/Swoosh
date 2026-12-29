import { useQuery } from '@apollo/client/react'
import { JournalAuthorsDocument } from '@/shared/graphql/generated'

export function useJournalAuthorsQuery() {
  const { data, refetch } = useQuery(JournalAuthorsDocument, {
    fetchPolicy: 'cache-and-network',
  })

  async function retryAuthors() {
    await refetch().catch(() => {})
  }

  return { authors: data?.journalAuthors ?? [], retryAuthors }
}
