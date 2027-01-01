import { useState } from 'react'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { NO_CHANGES_MESSAGE } from '@/shared/constants'
import type { DeliveryPricesInput } from '@/shared/graphql/generated'
import { useUpdateDeliveryPricesMutation } from '../queries'
import { toPricesInput, toPricesValues } from '../utils'
import { PRICES_SAVED_MESSAGE } from '../constants'
import type { PricesValues } from '../types'

export function usePricesSave(prices: DeliveryPricesInput) {
  const { updateDeliveryPrices } = useUpdateDeliveryPricesMutation()

  const [saved, setSaved] = useState(prices)

  async function save(values: PricesValues) {
    const input = toPricesInput(values)

    const isSame =
      input.courierPrice === saved.courierPrice &&
      input.freeCourierFrom === saved.freeCourierFrom

    if (isSame) {
      toast.success(NO_CHANGES_MESSAGE)

      return { savedValues: toPricesValues(saved) }
    }

    try {
      const updated = await updateDeliveryPrices(input)

      if (!updated) return

      setSaved(updated)
      toast.success(PRICES_SAVED_MESSAGE)

      return { savedValues: toPricesValues(updated) }
    } catch (error) {
      return toApiFailure(error)
    }
  }

  return { savedValues: toPricesValues(saved), save }
}
