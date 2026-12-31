import { useMutation } from '@apollo/client/react'
import {
  UpdatePromoCodeDocument,
  type PromoCodeInput,
} from '@/shared/graphql/generated'

export function useUpdatePromoCodeMutation() {
  const [sendChange, { loading }] = useMutation(UpdatePromoCodeDocument)

  async function updatePromoCode(id: string, input: PromoCodeInput) {
    await sendChange({ variables: { id, input } })
  }

  return { updatePromoCode, isUpdating: loading }
}
