import type { FieldErrors } from '@swoosh/shared'
import type { API_FAILURE_CODE } from '../constants'

export type ApiFailureCode =
  (typeof API_FAILURE_CODE)[keyof typeof API_FAILURE_CODE]

export interface ApiFailure {
  code: ApiFailureCode
  message: string
  fields?: FieldErrors
  retryAfter?: number
}
