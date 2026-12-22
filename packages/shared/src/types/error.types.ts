import type { ERROR_CODE, FIELD_ERROR_CODE } from '../constants/error-codes'

export type ErrorCode = (typeof ERROR_CODE)[keyof typeof ERROR_CODE]

export type FieldErrorCode =
  (typeof FIELD_ERROR_CODE)[keyof typeof FIELD_ERROR_CODE]

export type FieldErrors = Record<string, FieldErrorCode>

export interface ErrorExtensions {
  code: ErrorCode
  fields?: FieldErrors
  retryAfter?: number
}
