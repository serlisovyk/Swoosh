import { FIELD_ERROR_CODE, type ApiFailure } from '@swoosh/shared'
import { COLORS_REFUSAL_MESSAGES } from '../../constants'

export function toFormRefusal({ message, fields }: ApiFailure) {
  const colorsCode = fields?.colors

  if (colorsCode === FIELD_ERROR_CODE.TAKEN) {
    return { message: COLORS_REFUSAL_MESSAGES.TAKEN, fields }
  }

  if (colorsCode === FIELD_ERROR_CODE.INVALID) {
    return { message: COLORS_REFUSAL_MESSAGES.INVALID, fields }
  }

  return { message, fields }
}
