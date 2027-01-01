import { formatPrice } from '@swoosh/shared'
import { toSumInCents } from '@/shared/utils'

export function toPricesNote(
  courierPrice: string,
  freeCourierFrom: string,
): string | undefined {
  const price = toSumInCents(courierPrice)
  const freeFrom = toSumInCents(freeCourierFrom)

  if (price === undefined || freeFrom === undefined) return

  if (price === 0 || freeFrom === 0) {
    return 'The courier is free for every order.'
  }

  return `The courier costs ${formatPrice(price)} and is free when the items come to ${formatPrice(freeFrom)} or more.`
}
