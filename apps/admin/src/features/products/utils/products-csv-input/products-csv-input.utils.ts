import type { AdminProductsCsvInput } from '@/shared/graphql/generated'
import type { ProductsAddress } from '../../types'
import { toProductsInput } from '../products-address'

export function toProductsCsvInput(
  address: ProductsAddress,
): AdminProductsCsvInput {
  const { page, pageSize, ...input } = toProductsInput(address, 1)

  return input
}
