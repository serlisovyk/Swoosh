import { CombinedGraphQLErrors } from '@apollo/client'
import { FILE_NOT_FOUND_MESSAGE } from '../../constants'

export function isFileGone(error: unknown) {
  if (!CombinedGraphQLErrors.is(error)) return false

  return error.errors.some(({ message }) => message === FILE_NOT_FOUND_MESSAGE)
}
