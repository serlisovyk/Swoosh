import { skipToken, useQuery } from '@apollo/client/react'
import { useDocumentHidden } from '@swoosh/ui'
import { UnreadNotificationCountDocument } from '@/shared/graphql/generated'
import { UNREAD_POLL_INTERVAL_MS } from '../constants'

export function useUnreadCountQuery() {
  const isHidden = useDocumentHidden()

  const { data, previousData } = useQuery(
    UnreadNotificationCountDocument,
    isHidden
      ? skipToken
      : {
          fetchPolicy: 'cache-and-network',
          pollInterval: UNREAD_POLL_INTERVAL_MS,
        },
  )

  const shownData = data ?? previousData

  return { unreadCount: shownData?.unreadNotificationCount ?? 0 }
}
