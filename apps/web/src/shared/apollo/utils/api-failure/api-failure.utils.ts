import { CombinedGraphQLErrors } from '@apollo/client'
import {
  API_FAILURE_CODE,
  createApiFailure,
  readApiFailure,
  type ApiFailure,
} from '@swoosh/shared'

export function toApiFailure(error: unknown): ApiFailure {
  if (!CombinedGraphQLErrors.is(error)) {
    return createApiFailure(API_FAILURE_CODE.UNAVAILABLE)
  }

  return readApiFailure(error.errors[0]?.extensions)
}
