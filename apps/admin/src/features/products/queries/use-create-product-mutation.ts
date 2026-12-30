import { useMutation } from '@apollo/client/react'
import {
  CreateProductDocument,
  type ProductInput,
} from '@/shared/graphql/generated'

export function useCreateProductMutation() {
  const [sendProduct] = useMutation(CreateProductDocument)

  async function createProduct(input: ProductInput) {
    const { data } = await sendProduct({ variables: { input } })

    return data?.createProduct
  }

  return { createProduct }
}
