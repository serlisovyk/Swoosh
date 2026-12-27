import type { API_FAILURE_CODE } from '../constants/api-failure.constants'
import type { FieldErrors } from './error.types'

export type ApiFailureCode =
  (typeof API_FAILURE_CODE)[keyof typeof API_FAILURE_CODE]

export interface ApiFailure {
  code: ApiFailureCode
  message: string
  fields?: FieldErrors
  retryAfter?: number
}
