import { useMutation } from '@apollo/client/react'
import {
  CreatePromoCodeDocument,
  type PromoCodeInput,
} from '@/shared/graphql/generated'

export function useCreatePromoCodeMutation() {
  const [sendCreation, { loading }] = useMutation(CreatePromoCodeDocument)

  async function createPromoCode(input: PromoCodeInput) {
    await sendCreation({ variables: { input } })
  }

  return { createPromoCode, isCreating: loading }
}
