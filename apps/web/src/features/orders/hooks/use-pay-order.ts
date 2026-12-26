import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useEffectEvent } from 'react'
import { API_FAILURE_CODE } from '@/shared/apollo'
import { usePayOrderMutation } from '../queries'
import { keepOrderAddress, takePlannedPayment } from '../utils'
import { NOT_PAYABLE_MESSAGE } from '../constants'
import type { PayOrderProps } from '../types'

export function usePayOrder({ proof, onRefresh }: PayOrderProps) {
  const { payOrder, failure, isLeaving, reset } = usePayOrderMutation()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const isNotPayable = failure?.code === API_FAILURE_CODE.CONFLICT
  const failureMessage = isNotPayable ? NOT_PAYABLE_MESSAGE : failure?.message

  async function pay() {
    keepOrderAddress(pathname, searchParams)

    const refusal = await payOrder(proof)

    if (refusal?.code === API_FAILURE_CODE.CONFLICT) await onRefresh()
  }

  const payIfPlanned = useEffectEvent(() => {
    if (takePlannedPayment(proof.requestId)) void pay()
  })

  useEffect(() => payIfPlanned(), [])

  useEffect(() => {
    function wake({ persisted }: PageTransitionEvent) {
      if (persisted) reset()
    }

    window.addEventListener('pageshow', wake)

    return () => window.removeEventListener('pageshow', wake)
  }, [reset])

  return { pay, isLeaving, failureMessage }
}
