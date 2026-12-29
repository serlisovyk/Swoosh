import { useMutation } from '@apollo/client/react'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import {
  MarkAllNotificationsReadDocument,
  NotificationsDocument,
  UnreadNotificationCountDocument,
} from '@/shared/graphql/generated'

export function useMarkAllReadMutation() {
  const [sendMarkAll] = useMutation(MarkAllNotificationsReadDocument, {
    refetchQueries: [NotificationsDocument, UnreadNotificationCountDocument],
  })

  async function markAllRead(upTo: number) {
    try {
      await sendMarkAll({ variables: { upTo } })
    } catch (error) {
      toast.error(toApiFailure(error).message)
    }
  }

  return { markAllRead }
}
