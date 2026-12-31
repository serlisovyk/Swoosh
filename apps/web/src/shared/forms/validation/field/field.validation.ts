import {
  FIELD_ERROR_CODE,
  MESSAGE_MAX_LENGTH,
  NAME_MAX_LENGTH,
  UNQUOTED_ASCII_PATTERN,
  type FieldErrorCode,
} from '@swoosh/shared'

export function checkName(name: string): FieldErrorCode | undefined {
  if (name.trim().length > NAME_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG
}

export function checkMessage(message: string): FieldErrorCode | undefined {
  if (message.trim().length > MESSAGE_MAX_LENGTH) {
    return FIELD_ERROR_CODE.TOO_LONG
  }
}

export function checkReplyEmail(email: string): FieldErrorCode | undefined {
  if (!UNQUOTED_ASCII_PATTERN.test(email.trim())) {
    return FIELD_ERROR_CODE.INVALID
  }
}
