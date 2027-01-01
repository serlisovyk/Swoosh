import type { CategoryInput } from '@/shared/graphql/generated'
import type { CategoryRow } from '../../types'

export function toCategoryValues(
  category: CategoryRow | undefined,
): CategoryInput {
  return { name: category?.name ?? '', slug: category?.slug ?? '' }
}
