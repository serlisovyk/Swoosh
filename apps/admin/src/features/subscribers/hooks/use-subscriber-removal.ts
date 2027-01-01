import { useState } from 'react'
import { flushSync } from 'react-dom'
import { useApolloClient } from '@apollo/client/react'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast, useOpen } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { focusNeighbour } from '@/shared/list'
import { useDeleteSubscriberMutation } from '../queries'
import { toDeleteButtonId } from '../utils'
import { GONE_SUBSCRIBER_MESSAGE, RESULTS_ID } from '../constants'
import type { ReloadSubscribers, SubscriberRow } from '../types'

export function useSubscriberRemoval(
  subscribers: SubscriberRow[],
  reload: ReloadSubscribers,
) {
  const client = useApolloClient()
  const { deleteSubscriber, isDeleting } = useDeleteSubscriberMutation()
  const { isOpen, open, close } = useOpen()

  const [subscriber, setSubscriber] = useState<SubscriberRow>()

  function ask(target: SubscriberRow) {
    setSubscriber(target)
    open()
  }

  function cancel() {
    if (!isDeleting) close()
  }

  async function leave(removed: SubscriberRow, message: string) {
    toast.success(message)
    flushSync(close)
    focusNeighbour(subscribers, removed.id, toDeleteButtonId, RESULTS_ID)

    client.cache.evict({ id: client.cache.identify(removed) })
    client.cache.gc()
    await reload()
  }

  async function remove() {
    if (!subscriber || isDeleting) return

    try {
      await deleteSubscriber(subscriber.id)
    } catch (error) {
      const { code, message } = toApiFailure(error)

      if (code === API_FAILURE_CODE.NOT_FOUND) {
        await leave(subscriber, GONE_SUBSCRIBER_MESSAGE)
      } else {
        toast.error(message)
      }

      return
    }

    await leave(subscriber, 'Subscriber deleted')
  }

  return { isOpen, subscriber, isDeleting, ask, cancel, close, remove }
}
