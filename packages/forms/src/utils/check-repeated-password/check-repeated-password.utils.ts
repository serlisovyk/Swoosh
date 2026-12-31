import { FIELD_ERROR_CODE, type FieldErrorCode } from '@swoosh/shared'
import type { RepeatedPassword } from '../../types'

export function checkRepeatedPassword(
  repeatPassword: string,
  { password }: RepeatedPassword,
): FieldErrorCode | undefined {
  if (repeatPassword !== password) return FIELD_ERROR_CODE.INVALID
}
