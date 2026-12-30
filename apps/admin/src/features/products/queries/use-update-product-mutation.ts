import { useMutation } from '@apollo/client/react'
import { UpdateProductDocument } from '@/shared/graphql/generated'
import type { ProductUpdate } from '../types'

export function useUpdateProductMutation() {
  const [sendChanges] = useMutation(UpdateProductDocument)

  async function updateProduct(id: string, input: ProductUpdate) {
    const { data } = await sendChanges({ variables: { id, input } })

    return data?.updateProduct
  }

  return { updateProduct }
}
