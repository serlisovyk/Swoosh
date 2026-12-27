import {
  API_FAILURE_CODE,
  API_FAILURE_MESSAGES,
  DEFAULT_API_FAILURE_MESSAGE,
  FIELD_ERROR_CODE,
} from '../../constants'
import type { ApiFailure, ApiFailureCode, FieldErrors } from '../../types'

function isApiFailureCode(value: unknown): value is ApiFailureCode {
  return Object.values<unknown>(API_FAILURE_CODE).includes(value)
}

function isFieldErrors(value: unknown): value is FieldErrors {
  if (typeof value !== 'object' || value === null) return false

  const codes: unknown[] = Object.values(FIELD_ERROR_CODE)

  return Object.values(value).every((code) => codes.includes(code))
}

export function createApiFailure(code: ApiFailureCode): ApiFailure {
  const message = API_FAILURE_MESSAGES[code] ?? DEFAULT_API_FAILURE_MESSAGE

  return { code, message }
}

export function readApiFailure(
  extensions: Record<string, unknown> | undefined,
): ApiFailure {
  const { code, fields, retryAfter } = extensions ?? {}

  const failure = createApiFailure(
    isApiFailureCode(code) ? code : API_FAILURE_CODE.INTERNAL,
  )

  if (isFieldErrors(fields)) failure.fields = fields

  if (typeof retryAfter === 'number') failure.retryAfter = retryAfter

  return failure
}
