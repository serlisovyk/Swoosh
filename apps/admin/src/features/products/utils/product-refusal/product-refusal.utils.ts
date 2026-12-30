import { FIELD_ERROR_CODE, type ApiFailure } from '@swoosh/shared'
import { COLORS_REFUSAL_MESSAGES } from '../../constants'

export function toFormRefusal({ message, fields }: ApiFailure) {
  const colorsCode = fields?.colors

  const isTaken = colorsCode === FIELD_ERROR_CODE.TAKEN

  if (isTaken) return { message: COLORS_REFUSAL_MESSAGES.TAKEN, fields }

  return { message, fields }
}
