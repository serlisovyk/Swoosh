import { useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  PayOrderDocument,
  type PayOrderInput,
} from '@/shared/graphql/generated'
import { leaveShop } from '../utils/leave-shop'

export function usePayOrderMutation() {
  const [sendPayment, { data, loading, error, reset }] =
    useMutation(PayOrderDocument)

  const failure = error && toApiFailure(error)
  const isLeaving = loading || Boolean(data)

  async function payOrder(input: PayOrderInput) {
    try {
      const { data: payment } = await sendPayment({ variables: { input } })

      if (payment) leaveShop(payment.payOrder.url)
    } catch (sendError) {
      return toApiFailure(sendError)
    }
  }

  return { payOrder, failure, isLeaving, reset }
}
