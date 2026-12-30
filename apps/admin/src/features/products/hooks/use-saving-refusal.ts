import { API_FAILURE_CODE, FIELD_ERROR_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { SESSION_ENDED_UNSAVED_MESSAGE } from '@/shared/unsaved-work'
import { useLoadProductStock } from '../queries'
import { toFormRefusal } from '../utils/product-refusal'
import { CONFLICT_MESSAGE } from '../constants'
import type { ProductConflict } from '../types'

export function useSavingRefusal(productId: string, conflict: ProductConflict) {
  const { loadProductStock } = useLoadProductStock()

  async function readNewest() {
    try {
      await conflict.loadNewest()
    } catch (error) {
      toast.error(toApiFailure(error).message)
    }
  }

  async function refuse(error: unknown, isPublishing: boolean) {
    const failure = toApiFailure(error)

    if (failure.code === API_FAILURE_CODE.UNAUTHORIZED) {
      return { message: SESSION_ENDED_UNSAVED_MESSAGE }
    }

    if (failure.fields?.version === FIELD_ERROR_CODE.CHANGED) {
      await readNewest()
      conflict.open(isPublishing)

      return { message: CONFLICT_MESSAGE, fields: failure.fields }
    }

    if (failure.fields?.colors === FIELD_ERROR_CODE.INVALID) {
      await loadProductStock(productId)
    }

    return toFormRefusal(failure)
  }

  return { refuse }
}
