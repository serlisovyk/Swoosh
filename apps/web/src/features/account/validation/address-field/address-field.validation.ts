import {
  ADDRESS_MAX_LENGTH,
  FIELD_ERROR_CODE,
  type FieldErrorCode,
} from '@swoosh/shared'

export function checkAddressField(value: string): FieldErrorCode | undefined {
  if (value.trim().length > ADDRESS_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG
}
