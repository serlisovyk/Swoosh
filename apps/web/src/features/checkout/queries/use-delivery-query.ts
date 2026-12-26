import { useQuery } from '@apollo/client/react'
import { DeliveryDocument } from '@/shared/graphql/generated'
import type { Delivery } from '../types'

export function useDeliveryQuery(pageDelivery: Delivery) {
  const { data } = useQuery(DeliveryDocument, { fetchPolicy: 'cache-only' })

  return { delivery: data?.delivery ?? pageDelivery }
}
