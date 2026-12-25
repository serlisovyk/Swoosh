import { CombinedGraphQLErrors } from '@apollo/client'
import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'
import {
  API_FAILURE_CODE,
  API_FAILURE_MESSAGES,
  DEFAULT_API_FAILURE_MESSAGE,
} from '../../constants'
import type { ApiFailure, ApiFailureCode } from '../../types'

function isApiFailureCode(value: unknown): value is ApiFailureCode {
  return Object.values<unknown>(API_FAILURE_CODE).includes(value)
}

function isFieldErrors(value: unknown): value is FieldErrors {
  if (typeof value !== 'object' || value === null) return false

  const codes: unknown[] = Object.values(FIELD_ERROR_CODE)

  return Object.values(value).every((code) => codes.includes(code))
}

function createFailure(code: ApiFailureCode): ApiFailure {
  const message = API_FAILURE_MESSAGES[code] ?? DEFAULT_API_FAILURE_MESSAGE

  return { code, message }
}

export function toApiFailure(error: unknown): ApiFailure {
  if (!CombinedGraphQLErrors.is(error)) {
    return createFailure(API_FAILURE_CODE.UNAVAILABLE)
  }

  const { code, fields, retryAfter } = error.errors[0]?.extensions ?? {}

  const failure = createFailure(
    isApiFailureCode(code) ? code : API_FAILURE_CODE.INTERNAL,
  )

  if (isFieldErrors(fields)) failure.fields = fields

  if (typeof retryAfter === 'number') failure.retryAfter = retryAfter

  return failure
}
