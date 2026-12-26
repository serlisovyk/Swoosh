import {
  FIELD_ERROR_CODE,
  NAME_PART_MAX_LENGTH,
  type FieldErrorCode,
} from '@swoosh/shared'

export function checkNamePart(name: string): FieldErrorCode | undefined {
  if (name.trim().length > NAME_PART_MAX_LENGTH) {
    return FIELD_ERROR_CODE.TOO_LONG
  }
}
