import { API_FAILURE_CODE, FIELD_ERROR_CODE } from '@swoosh/shared'
import { toApiFailure } from '@/shared/apollo'

export function readDecisionFailure(error: unknown) {
  const { code, message, fields } = toApiFailure(error)

  const isChanged =
    code === API_FAILURE_CODE.VALIDATION_FAILED &&
    fields?.['version'] === FIELD_ERROR_CODE.CHANGED

  return { isChanged, message }
}
