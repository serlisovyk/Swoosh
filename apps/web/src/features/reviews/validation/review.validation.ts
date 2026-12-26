import {
  FIELD_ERROR_CODE,
  REVIEW_TEXT_MAX_LENGTH,
  type FieldErrorCode,
} from '@swoosh/shared'

export function checkReviewText(text: string): FieldErrorCode | undefined {
  if (text.trim().length > REVIEW_TEXT_MAX_LENGTH) {
    return FIELD_ERROR_CODE.TOO_LONG
  }
}
