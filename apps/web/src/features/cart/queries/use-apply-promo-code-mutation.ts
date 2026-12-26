import { useApolloClient, useMutation } from '@apollo/client/react'
import { toApiFailure, type ApiFailure } from '@/shared/apollo'
import {
  ApplyPromoCodeDocument,
  type ApplyPromoCodeInput,
} from '@/shared/graphql/generated'
import { changeCart } from '../utils'

export function useApplyPromoCodeMutation() {
  const client = useApolloClient()
  const [sendApply] = useMutation(ApplyPromoCodeDocument)

  async function applyPromoCode(input: ApplyPromoCodeInput) {
    let failure: ApiFailure | undefined

    await changeCart(client, async () => {
      try {
        const { data } = await sendApply({ variables: { input } })

        return data?.applyPromoCode
      } catch (error) {
        failure = toApiFailure(error)
      }
    })

    return failure
  }

  return { applyPromoCode }
}
