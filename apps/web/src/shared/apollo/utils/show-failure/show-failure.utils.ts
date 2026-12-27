import { API_FAILURE_CODE, type ApiFailure } from '@swoosh/shared'
import { toast } from '@swoosh/ui'

export function showFailure({ code, message }: ApiFailure) {
  if (code !== API_FAILURE_CODE.UNAUTHORIZED) toast.error(message)
}
