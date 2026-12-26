import type { AddressDataFragment } from '@/shared/graphql/generated'
import type { AddressValues } from '../../types'

export function toAddressValues(
  address: AddressDataFragment | undefined,
): AddressValues {
  return {
    company: address?.company ?? '',
    region: address?.region ?? '',
    city: address?.city ?? '',
    street: address?.street ?? '',
    postalCode: address?.postalCode ?? '',
    house: address?.house ?? '',
  }
}
