import { DeliveryMethod, type OrderInput } from '@/shared/graphql/generated'
import type { CheckoutValues, OrderSeen } from '../../types'

export function toOrderInput(
  values: CheckoutValues,
  { requestId, expectedTotal }: OrderSeen,
): OrderInput {
  const { firstName, lastName, email, phone, comment } = values
  const { shopId, paymentMethod, createAccount, password } = values

  return {
    requestId,
    expectedTotal,
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: email.trim(),
    phone,
    deliveryMethod: DeliveryMethod.PICKUP,
    shopId,
    paymentMethod,
    comment: comment.trim() || null,
    password: createAccount ? password : undefined,
  }
}
