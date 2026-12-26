import type { AddressInput } from '@/shared/graphql/generated'
import { ADDRESS_FIELD_NAMES } from '../../constants'
import type { Address } from '../../types'

export function toAddressInput(values: AddressInput) {
  const input: AddressInput = {}

  for (const field of ADDRESS_FIELD_NAMES) {
    const value = values[field] ?? ''

    input[field] = value.trim() || null
  }

  return input
}

export function pickFilledAddress(address: Address | null | undefined) {
  if (!address) return

  const isFilled = ADDRESS_FIELD_NAMES.some((field) => address[field])

  if (isFilled) return address
}
