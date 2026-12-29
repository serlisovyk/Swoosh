import { useMutation } from '@apollo/client/react'
import {
  ChangeOrderStatusDocument,
  type OrderStatusInput,
} from '@/shared/graphql/generated'

export function useChangeOrderStatusMutation(id: string) {
  const [sendStatus] = useMutation(ChangeOrderStatusDocument)

  async function changeOrderStatus(input: OrderStatusInput) {
    await sendStatus({ variables: { id, input } })
  }

  return { changeOrderStatus }
}
