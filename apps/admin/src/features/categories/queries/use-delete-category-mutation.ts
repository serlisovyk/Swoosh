import { useMutation } from '@apollo/client/react'
import { DeleteCategoryDocument } from '@/shared/graphql/generated'

export function useDeleteCategoryMutation() {
  const [sendRemoval, { loading }] = useMutation(DeleteCategoryDocument)

  async function deleteCategory(id: string) {
    await sendRemoval({ variables: { id } })
  }

  return { deleteCategory, isDeleting: loading }
}
