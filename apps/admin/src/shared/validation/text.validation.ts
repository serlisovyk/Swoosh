import {
  FIELD_ERROR_CODE,
  NAME_MAX_LENGTH,
  SLUG_MAX_LENGTH,
  SLUG_PATTERN,
} from '@swoosh/shared'

export function checkName(name: string) {
  if (name.trim().length > NAME_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG
}

export function checkAddress(address: string) {
  if (address.length > SLUG_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG

  if (address && !SLUG_PATTERN.test(address)) return FIELD_ERROR_CODE.INVALID
}
