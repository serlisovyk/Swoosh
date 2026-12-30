import { useNavigate } from 'react-router'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { ROUTES } from '@/shared/config'
import { useCreateProductMutation } from '../queries'
import { toFormRefusal } from '../utils/product-refusal'
import { toProductInput } from '../utils/product-values'
import { DRAFT_CREATED_MESSAGE } from '../constants'
import type { ProductFormValues } from '../types'

export function useProductCreation() {
  const navigate = useNavigate()
  const { createProduct } = useCreateProductMutation()

  async function create(values: ProductFormValues) {
    try {
      const product = await createProduct(toProductInput(values))

      if (!product) return

      toast.success(DRAFT_CREATED_MESSAGE)
      await navigate(ROUTES.PRODUCT(product.id), { replace: true })
    } catch (error) {
      return toFormRefusal(toApiFailure(error))
    }
  }

  return { create }
}
