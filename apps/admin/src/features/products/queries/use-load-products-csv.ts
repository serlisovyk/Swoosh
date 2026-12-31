import { useApolloClient } from '@apollo/client/react'
import {
  AdminProductsCsvDocument,
  type AdminProductsCsvInput,
  type CsvSeparator,
} from '@/shared/graphql/generated'

export function useLoadProductsCsv() {
  const client = useApolloClient()

  async function loadProductsCsv(
    input: AdminProductsCsvInput,
    separator: CsvSeparator,
  ) {
    const { data } = await client.query({
      query: AdminProductsCsvDocument,
      variables: { input, separator },
      fetchPolicy: 'no-cache',
    })

    return data?.adminProductsCsv
  }

  return { loadProductsCsv }
}
