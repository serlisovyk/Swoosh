import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { NotificationsDocument } from '@/shared/graphql/generated'
import { NOTIFICATIONS_SHOWN } from '../constants'

export function useNotificationsQuery() {
  const { data, error, refetch } = useQuery(NotificationsDocument, {
    fetchPolicy: 'cache-and-network',
    variables: { input: { pageSize: NOTIFICATIONS_SHOWN } },
  })

  const shownData = error ? undefined : data
  const errorMessage = error && toApiFailure(error).message

  async function reload() {
    await refetch().catch(() => {})
  }

  return {
    notifications: shownData?.notifications.items,
    errorMessage,
    reload,
  }
}
