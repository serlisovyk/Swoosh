import { useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  CreateIndividualOrderDocument,
  type IndividualOrderInput,
} from '@/shared/graphql/generated'

export function useCreateCustomOrderMutation() {
  const [sendOrder] = useMutation(CreateIndividualOrderDocument)

  async function createCustomOrder(input: IndividualOrderInput) {
    try {
      await sendOrder({ variables: { input } })
    } catch (error) {
      return toApiFailure(error)
    }
  }

  return { createCustomOrder }
}
