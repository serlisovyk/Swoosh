import { useMutation } from '@apollo/client/react'
import {
  CategoriesDocument,
  CreateCategoryDocument,
  type CategoryInput,
} from '@/shared/graphql/generated'

export function useCreateCategoryMutation() {
  const [sendCreation, { loading }] = useMutation(CreateCategoryDocument, {
    update: (cache, { data }) => {
      if (!data) return

      cache.updateQuery({ query: CategoriesDocument }, (cached) => {
        if (!cached) return

        return { categories: [...cached.categories, data.createCategory] }
      })
    },
  })

  async function createCategory(input: CategoryInput) {
    await sendCreation({ variables: { input } })
  }

  return { createCategory, isCreating: loading }
}
