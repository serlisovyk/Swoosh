import { useRef } from 'react'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { useSetPromoCodeActiveMutation } from '../queries'
import { RESULTS_ID } from '../constants'
import type { PromoCodeRow, ReloadPromoCodes } from '../types'

export function usePromoCodeSwitch(reload: ReloadPromoCodes) {
  const { setPromoCodeActive } = useSetPromoCodeActiveMutation()
  const sentIds = useRef(new Set<string>())

  async function toggle({ id, code, isActive }: PromoCodeRow) {
    if (sentIds.current.has(id)) return

    sentIds.current.add(id)

    try {
      await setPromoCodeActive(id, !isActive)
    } catch (error) {
      const { code: failureCode, message } = toApiFailure(error)

      toast.error(message)

      if (failureCode === API_FAILURE_CODE.NOT_FOUND) {
        document.getElementById(RESULTS_ID)?.focus()
        await reload()
      }

      return
    } finally {
      sentIds.current.delete(id)
    }

    const state = isActive ? 'off' : 'on'

    toast.success(`${code} is switched ${state}`)
  }

  return { toggle }
}
