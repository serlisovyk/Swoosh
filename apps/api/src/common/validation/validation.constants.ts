import { FIELD_ERROR_CODE, type FieldErrorCode } from '@swoosh/shared'

export const VALIDATION_MESSAGE = 'Validation failed'

export const NUL_CHARACTER = '\u0000'

export const FIELD_ERROR_BY_CONSTRAINT: [string, FieldErrorCode][] = [
  ['isDefined', FIELD_ERROR_CODE.REQUIRED],
  ['isNotEmpty', FIELD_ERROR_CODE.REQUIRED],
  ['maxLength', FIELD_ERROR_CODE.TOO_LONG],
  ['arrayMaxSize', FIELD_ERROR_CODE.TOO_LONG],
  ['minLength', FIELD_ERROR_CODE.TOO_SHORT],
  ['arrayMinSize', FIELD_ERROR_CODE.TOO_SHORT],
]
