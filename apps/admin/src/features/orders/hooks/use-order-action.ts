import { useState } from 'react'
import { useApolloClient } from '@apollo/client/react'
import { toast } from '@swoosh/ui'
import { AdminOrderDocument } from '@/shared/graphql/generated'
import {
  useChangeOrderStatusMutation,
  useRefundOrderMutation,
} from '../queries'
import { readActionFailure } from '../utils'
import {
  ORDER_ACTION,
  ORDER_ACTION_STATUSES,
  ORDER_ACTION_TEXTS,
} from '../constants'
import type { OrderAction } from '../types'

export function useOrderAction(id: string) {
  const client = useApolloClient()
  const { changeOrderStatus } = useChangeOrderStatusMutation(id)
  const { refundOrder } = useRefundOrderMutation(id)

  const [isSending, setIsSending] = useState(false)

  function send(action: OrderAction, reason: string | null) {
    if (action === ORDER_ACTION.REFUND) return refundOrder({ reason })

    const status = ORDER_ACTION_STATUSES[action]

    return changeOrderStatus({ status, reason })
  }

  async function readOrderAnew() {
    await client
      .query({
        query: AdminOrderDocument,
        variables: { id },
        fetchPolicy: 'network-only',
      })
      .catch(() => {})
  }

  async function act(action: OrderAction, reason: string | null) {
    setIsSending(true)

    try {
      await send(action, reason)
      toast.success(ORDER_ACTION_TEXTS[action].done)
    } catch (error) {
      toast.error(readActionFailure(error))
      await readOrderAnew()
    }

    setIsSending(false)
  }

  return { isSending, act }
}
