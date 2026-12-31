import { useApolloClient } from '@apollo/client/react'
import {
  AdminOrdersCsvDocument,
  type AdminOrdersCsvInput,
  type CsvSeparator,
} from '@/shared/graphql/generated'

export function useLoadOrdersCsv() {
  const client = useApolloClient()

  async function loadOrdersCsv(
    input: AdminOrdersCsvInput,
    separator: CsvSeparator,
  ) {
    const { data } = await client.query({
      query: AdminOrdersCsvDocument,
      variables: { input, separator },
      fetchPolicy: 'no-cache',
    })

    return data?.adminOrdersCsv
  }

  return { loadOrdersCsv }
}
