import { useMutation } from '@apollo/client/react'
import {
  RefundOrderDocument,
  type RefundOrderInput,
} from '@/shared/graphql/generated'

export function useRefundOrderMutation(id: string) {
  const [sendRefund] = useMutation(RefundOrderDocument)

  async function refundOrder(input: RefundOrderInput) {
    await sendRefund({ variables: { id, input } })
  }

  return { refundOrder }
}
