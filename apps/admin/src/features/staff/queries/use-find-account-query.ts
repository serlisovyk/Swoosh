import { useApolloClient } from '@apollo/client/react'
import { StaffAccountsDocument } from '@/shared/graphql/generated'
import { ACCOUNTS_SEARCHED } from '../constants'

export function useFindAccountQuery() {
  const client = useApolloClient()

  async function findAccount(email: string) {
    const { data } = await client.query({
      query: StaffAccountsDocument,
      variables: { input: { search: email, pageSize: ACCOUNTS_SEARCHED } },
      fetchPolicy: 'no-cache',
    })

    return data?.users.items.find((account) => account.email === email)
  }

  return { findAccount }
}
