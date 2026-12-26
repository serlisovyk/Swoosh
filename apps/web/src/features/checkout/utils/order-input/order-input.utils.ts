import type { FormValues } from '@/shared/forms'
import {
  DeliveryMethod,
  PaymentMethod,
  type OrderInput,
} from '@/shared/graphql/generated'
import type { OrderSeen } from '../../types'

export function toOrderInput(
  formValues: FormValues,
  { requestId, expectedTotal }: OrderSeen,
): OrderInput {
  const { firstName = '', lastName = '', email = '', phone = '' } = formValues
  const { shopId, comment = '', createAccount, password } = formValues

  const isPaidInCash = formValues.paymentMethod === PaymentMethod.CASH

  return {
    requestId,
    expectedTotal,
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: email.trim(),
    phone,
    deliveryMethod: DeliveryMethod.PICKUP,
    shopId,
    paymentMethod: isPaidInCash
      ? PaymentMethod.CASH
      : PaymentMethod.CARD_ON_RECEIPT,
    comment: comment.trim() || null,
    password: createAccount ? password : undefined,
  }
}
