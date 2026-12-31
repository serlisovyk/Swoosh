import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import {
  useCreatePromoCodeMutation,
  useUpdatePromoCodeMutation,
} from '../queries'
import { toPromoCodeInput } from '../utils'
import type { PromoCodeFormValues, PromoCodeSaveParts } from '../types'

export function usePromoCodeSave({
  promoCode,
  reload,
  onCreated,
  onSaved,
}: PromoCodeSaveParts) {
  const { createPromoCode, isCreating } = useCreatePromoCodeMutation()
  const { updatePromoCode, isUpdating } = useUpdatePromoCodeMutation()

  async function send(values: PromoCodeFormValues) {
    const input = toPromoCodeInput(values, promoCode?.expiresAt)

    if (promoCode) return updatePromoCode(promoCode.id, input)

    await createPromoCode(input)
    await onCreated()
  }

  async function save(values: PromoCodeFormValues) {
    try {
      await send(values)
    } catch (error) {
      const failure = toApiFailure(error)

      if (failure.code === API_FAILURE_CODE.NOT_FOUND) await reload()

      return failure
    }

    toast.success(promoCode ? 'Promo code saved' : 'Promo code created')
    onSaved()
  }

  return { isSaving: isCreating || isUpdating, save }
}
