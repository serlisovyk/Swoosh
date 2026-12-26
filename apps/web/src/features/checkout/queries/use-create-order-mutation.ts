import { useApolloClient, useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { getCaptchaContext } from '@/shared/forms'
import {
  CartDocument,
  CreateOrderDocument,
  type OrderInput,
} from '@/shared/graphql/generated'
import { getCartRefusal } from '../utils'

export function useCreateOrderMutation() {
  const client = useApolloClient()
  const [sendOrder] = useMutation(CreateOrderDocument, {
    refetchQueries: [CartDocument],
  })

  async function createOrder(input: OrderInput, captchaToken: string) {
    const context = getCaptchaContext(captchaToken)

    try {
      await sendOrder({ variables: { input }, context })
    } catch (error) {
      const failure = toApiFailure(error)
      const cartRefusal = getCartRefusal(failure.fields)

      if (!cartRefusal) return failure

      await client.refetchQueries({ include: [CartDocument] }).catch(() => {})

      return { code: failure.code, message: cartRefusal }
    }
  }

  return { createOrder }
}
