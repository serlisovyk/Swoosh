import {
  FIELD_ERROR_CODE,
  PROMO_CODE_MAX_LENGTH,
  type FieldErrorCode,
} from '@swoosh/shared'
import { keepFailed, type FormValues } from '@/shared/forms'

function checkCode(code = ''): FieldErrorCode | undefined {
  const typedCode = code.trim()

  if (!typedCode) return FIELD_ERROR_CODE.REQUIRED

  if (typedCode.length > PROMO_CODE_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG
}

export function checkPromoCodeForm({ code }: FormValues) {
  return keepFailed({ code: checkCode(code) })
}
