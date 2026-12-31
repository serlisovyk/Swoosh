import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { StaffAccountsDocument } from '@/shared/graphql/generated'
import { STAFF_ROLES } from '@/shared/session'
import { STAFF_PAGE_SIZE } from '../constants'

export function useStaffAccountsQuery(page: number) {
  const input = { page, pageSize: STAFF_PAGE_SIZE, roles: STAFF_ROLES }

  const { data, previousData, loading, error, refetch } = useQuery(
    StaffAccountsDocument,
    { fetchPolicy: 'cache-and-network', variables: { input } },
  )

  const shownData = error ? undefined : (data ?? previousData)
  const errorMessage = error && toApiFailure(error).message

  async function reload() {
    await refetch().catch(() => undefined)
  }

  return {
    accountsPage: shownData?.users,
    isLoading: loading,
    errorMessage,
    reload,
  }
}
