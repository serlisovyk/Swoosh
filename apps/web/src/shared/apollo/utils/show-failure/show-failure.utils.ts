import { toast } from '@swoosh/ui'
import { API_FAILURE_CODE } from '../../constants'
import type { ApiFailure } from '../../types'

export function showFailure({ code, message }: ApiFailure) {
  if (code !== API_FAILURE_CODE.UNAUTHORIZED) toast.error(message)
}
