import type { PayOrderInput } from '@/shared/graphql/generated'
import { sessionStore } from '@/shared/utils'
import { PLANNED_PAYMENT_KEY } from '../../constants'

export function planPayment(requestId: string) {
  sessionStore.write(PLANNED_PAYMENT_KEY, requestId)
}

export function takePlannedPayment(requestId: PayOrderInput['requestId']) {
  const isPlanned =
    Boolean(requestId) && sessionStore.read(PLANNED_PAYMENT_KEY) === requestId

  if (isPlanned) sessionStore.remove(PLANNED_PAYMENT_KEY)

  return isPlanned
}
