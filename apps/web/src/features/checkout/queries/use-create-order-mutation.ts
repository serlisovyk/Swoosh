import { useApolloClient, useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { getCaptchaContext } from '@/shared/forms'
import {
  CartDocument,
  CreateOrderDocument,
  DeliveryDocument,
  type OrderInput,
} from '@/shared/graphql/generated'
import { getCartRefusal } from '../utils'

export function useCreateOrderMutation() {
  const client = useApolloClient()
  const [sendOrder] = useMutation(CreateOrderDocument, {
    refetchQueries: [CartDocument],
  })

  async function readDelivery() {
    await client
      .query({ query: DeliveryDocument, fetchPolicy: 'network-only' })
      .catch(() => {})
  }

  async function createOrder(input: OrderInput, captchaToken: string) {
    const context = getCaptchaContext(captchaToken)

    try {
      await sendOrder({ variables: { input }, context })
    } catch (error) {
      const failure = toApiFailure(error)
      const cartRefusal = getCartRefusal(failure.fields)

      if (!cartRefusal) return failure

      await client.refetchQueries({ include: [CartDocument] }).catch(() => {})

      if (failure.fields?.expectedTotal) await readDelivery()

      return { code: failure.code, message: cartRefusal }
    }
  }

  return { createOrder }
}
