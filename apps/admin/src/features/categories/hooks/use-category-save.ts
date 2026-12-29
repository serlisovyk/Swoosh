import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import type { CategoryInput } from '@/shared/graphql/generated'
import {
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
} from '../queries'
import type { CategorySaveParts } from '../types'

export function useCategorySave({
  category,
  reload,
  onSaved,
}: CategorySaveParts) {
  const { createCategory, isCreating } = useCreateCategoryMutation()
  const { updateCategory, isUpdating } = useUpdateCategoryMutation()

  function send(input: CategoryInput) {
    if (!category) return createCategory(input)

    return updateCategory(category.id, input)
  }

  async function save(input: CategoryInput) {
    try {
      await send(input)
    } catch (error) {
      const failure = toApiFailure(error)

      if (failure.code === API_FAILURE_CODE.NOT_FOUND) await reload()

      return failure
    }

    toast.success(category ? 'Category saved' : 'Category created')
    onSaved()
  }

  return { isSaving: isCreating || isUpdating, save }
}
