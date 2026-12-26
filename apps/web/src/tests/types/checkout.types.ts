import type { DeliveryQuery } from '@/shared/graphql/generated'

export interface CheckoutStubProps {
  shops: DeliveryQuery['delivery']['shops']
}
