import { INNER_ADDRESS_PATTERN } from '../../constants'

export function isInnerAddress(address: string): boolean {
  return INNER_ADDRESS_PATTERN.test(address)
}
