import { useState } from 'react'
import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { StaffInvitationsDocument } from '@/shared/graphql/generated'
import { INVITATIONS_SHOWN } from '../constants'

export function useStaffInvitationsQuery() {
  const { data, loading, error, refetch } = useQuery(StaffInvitationsDocument, {
    fetchPolicy: 'cache-and-network',
    variables: { input: { pageSize: INVITATIONS_SHOWN } },
  })

  const [isRetrying, setIsRetrying] = useState(false)

  const shownData = error ? undefined : data
  const errorMessage = error && toApiFailure(error).message

  const invitations = shownData?.staffInvitations.items ?? []

  async function reload() {
    await refetch().catch(() => undefined)
  }

  async function retry() {
    setIsRetrying(true)
    await reload()
    setIsRetrying(false)
  }

  return {
    invitations,
    isLoading: loading,
    isShown: isRetrying || Boolean(errorMessage) || invitations.length > 0,
    errorMessage,
    reload,
    retry,
  }
}
