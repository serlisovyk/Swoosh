import { useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { getCaptchaContext } from '@/shared/forms'
import {
  CreateIndividualOrderDocument,
  type IndividualOrderInput,
} from '@/shared/graphql/generated'

export function useCreateCustomOrderMutation() {
  const [sendOrder] = useMutation(CreateIndividualOrderDocument)

  async function createCustomOrder(
    input: IndividualOrderInput,
    captchaToken: string,
  ) {
    const context = getCaptchaContext(captchaToken)

    try {
      await sendOrder({ variables: { input }, context })
    } catch (error) {
      return toApiFailure(error)
    }
  }

  return { createCustomOrder }
}
