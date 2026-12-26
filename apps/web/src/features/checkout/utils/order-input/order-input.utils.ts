import {
  DeliveryMethod,
  type OrderAddressInput,
  type OrderInput,
} from '@/shared/graphql/generated'
import type { AddressValues, CheckoutValues, OrderSeen } from '../../types'

function toOrderAddress({
  company,
  region,
  city,
  street,
  postalCode,
  house,
}: AddressValues): OrderAddressInput {
  return {
    company: company.trim() || null,
    region: region.trim(),
    city: city.trim(),
    street: street.trim(),
    postalCode: postalCode.trim(),
    house: house.trim(),
  }
}

export function toOrderInput(
  values: CheckoutValues,
  { requestId, expectedTotal }: OrderSeen,
): OrderInput {
  const { firstName, lastName, email, phone, comment } = values
  const { shopId, paymentMethod, createAccount, password } = values
  const { deliveryMethod, address } = values

  const isCourier = deliveryMethod === DeliveryMethod.COURIER

  return {
    requestId,
    expectedTotal,
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: email.trim(),
    phone,
    deliveryMethod,
    shopId: isCourier ? undefined : shopId,
    address: isCourier ? toOrderAddress(address) : undefined,
    paymentMethod,
    comment: comment.trim() || null,
    password: createAccount ? password : undefined,
  }
}
