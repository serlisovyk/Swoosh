import { useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { ROUTES } from '@/shared/config'
import { SESSION_ENDED_UNSAVED_MESSAGE } from '@/shared/unsaved-work'
import { useCreateProductMutation } from '../queries'
import { toFormRefusal } from '../utils/product-refusal'
import { toProductInput } from '../utils/product-values'
import { DRAFT_CREATED_MESSAGE } from '../constants'
import type { ProductFormValues } from '../types'

export function useProductCreation(onCreated: () => void) {
  const navigate = useNavigate()
  const { createProduct } = useCreateProductMutation()

  const isOpenRef = useRef(false)

  useEffect(() => {
    isOpenRef.current = true

    return () => {
      isOpenRef.current = false
    }
  }, [])

  async function create(values: ProductFormValues) {
    try {
      const product = await createProduct(toProductInput(values))

      if (!product) return

      toast.success(DRAFT_CREATED_MESSAGE)

      if (!isOpenRef.current) return

      flushSync(onCreated)
      await navigate(ROUTES.PRODUCT(product.id), { replace: true })
    } catch (error) {
      const failure = toApiFailure(error)

      if (failure.code === API_FAILURE_CODE.UNAUTHORIZED) {
        return { message: SESSION_ENDED_UNSAVED_MESSAGE }
      }

      return toFormRefusal(failure)
    }
  }

  return { create }
}
