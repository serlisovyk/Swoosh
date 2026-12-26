import type { FormValues } from '@/shared/forms'
import type { AddressInput } from '@/shared/graphql/generated'
import { ADDRESS_FIELDS } from '../../constants'
import type { Address } from '../../types'

export function toAddressInput(values: FormValues) {
  const input: AddressInput = {}

  for (const field of ADDRESS_FIELDS) {
    const value = values[field] ?? ''

    input[field] = value.trim() || null
  }

  return input
}

export function pickFilledAddress(address: Address | null | undefined) {
  if (!address) return

  const isFilled = ADDRESS_FIELDS.some((field) => address[field])

  if (isFilled) return address
}
