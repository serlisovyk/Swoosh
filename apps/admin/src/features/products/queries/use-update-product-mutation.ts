import { useMutation } from '@apollo/client/react'
import {
  UpdateProductDocument,
  type UpdateProductInput,
} from '@/shared/graphql/generated'

export function useUpdateProductMutation() {
  const [sendChanges] = useMutation(UpdateProductDocument)

  async function updateProduct(id: string, input: UpdateProductInput) {
    const { data } = await sendChanges({ variables: { id, input } })

    return data?.updateProduct
  }

  return { updateProduct }
}
