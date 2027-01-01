import { useMutation } from '@apollo/client/react'
import {
  UpdateDeliveryPricesDocument,
  type DeliveryPricesInput,
} from '@/shared/graphql/generated'

export function useUpdateDeliveryPricesMutation() {
  const [sendChange] = useMutation(UpdateDeliveryPricesDocument)

  async function updateDeliveryPrices(input: DeliveryPricesInput) {
    const { data } = await sendChange({ variables: { input } })

    return data?.updateDeliveryPrices
  }

  return { updateDeliveryPrices }
}
