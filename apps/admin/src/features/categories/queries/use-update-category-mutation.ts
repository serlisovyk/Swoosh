import { useMutation } from '@apollo/client/react'
import {
  UpdateCategoryDocument,
  type CategoryInput,
} from '@/shared/graphql/generated'

export function useUpdateCategoryMutation() {
  const [sendChange, { loading }] = useMutation(UpdateCategoryDocument)

  async function updateCategory(id: string, input: CategoryInput) {
    await sendChange({ variables: { id, input } })
  }

  return { updateCategory, isUpdating: loading }
}
