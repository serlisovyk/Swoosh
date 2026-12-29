import { useMutation } from '@apollo/client/react'
import {
  MarkNotificationReadDocument,
  UnreadNotificationCountDocument,
} from '@/shared/graphql/generated'
import type { NotificationData } from '../types'

export function useMarkReadMutation() {
  const [sendMark] = useMutation(MarkNotificationReadDocument, {
    refetchQueries: [UnreadNotificationCountDocument],
  })

  async function markRead(notification: NotificationData) {
    await sendMark({
      variables: { id: notification.id },
      update: (cache) =>
        void cache.modify({
          id: cache.identify(notification),
          fields: { isRead: () => true },
        }),
    }).catch(() => {})
  }

  return { markRead }
}
