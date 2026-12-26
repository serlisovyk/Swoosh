import {
  FIELD_ERROR_CODE,
  NAME_MAX_LENGTH,
  type FieldErrorCode,
} from '@swoosh/shared'
import type { RepeatedPassword } from '../../types'

export function checkName(name: string): FieldErrorCode | undefined {
  if (name.trim().length > NAME_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG
}

export function checkRepeatedPassword(
  repeatPassword: string,
  { password }: RepeatedPassword,
): FieldErrorCode | undefined {
  if (repeatPassword !== password) return FIELD_ERROR_CODE.INVALID
}
