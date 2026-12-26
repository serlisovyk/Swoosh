import {
  FIELD_ERROR_CODE,
  PROMO_CODE_MAX_LENGTH,
  type FieldErrorCode,
} from '@swoosh/shared'

export function checkPromoCode(code: string): FieldErrorCode | undefined {
  const typedCode = code.trim()

  if (!typedCode) return FIELD_ERROR_CODE.REQUIRED

  if (typedCode.length > PROMO_CODE_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG
}
