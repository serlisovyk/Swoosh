import type { DeliveryQuery } from '@/shared/graphql/generated'

export interface CheckoutStubProps {
  delivery: DeliveryQuery['delivery']
}
