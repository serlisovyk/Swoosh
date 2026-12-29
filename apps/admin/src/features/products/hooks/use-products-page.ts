import { readLastPage } from '@/shared/list'
import { useAdminProductsQuery } from '../queries'
import { toProductsInput } from '../utils'
import { PRODUCTS_PAGE_SIZE } from '../constants'
import type { ProductsAddress } from '../types'

export function useProductsPage(address: ProductsAddress, page: number) {
  const { productsPage, isLoading, errorMessage, retry } =
    useAdminProductsQuery(toProductsInput(address, page))

  const rows = productsPage?.items ?? []
  const total = productsPage?.total ?? 0

  const isAnswered = !isLoading && productsPage !== undefined
  const isEmpty = isAnswered && total === 0

  const lastPage = readLastPage(total, PRODUCTS_PAGE_SIZE)
  const isPastLastPage = isAnswered && page > lastPage

  return {
    rows,
    total,
    isLoading,
    isEmpty,
    lastPage,
    isPastLastPage,
    errorMessage,
    retry,
  }
}
