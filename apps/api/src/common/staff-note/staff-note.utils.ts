import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { ValidationException } from '@/common/validation'

export function checkNoteVersion(current: number, read: number): void {
  if (current !== read) {
    throw new ValidationException({ version: FIELD_ERROR_CODE.CHANGED })
  }
}

export function isNoteChanged(
  before: string | null,
  note: string | null | undefined,
): boolean {
  return note !== undefined && note !== before
}
