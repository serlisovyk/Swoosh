import { useMutation } from '@apollo/client/react'
import { DeleteArticleDocument } from '@/shared/graphql/generated'

export function useDeleteArticleMutation() {
  const [sendRemoval] = useMutation(DeleteArticleDocument)

  async function deleteArticle(id: string) {
    await sendRemoval({ variables: { id } })
  }

  return { deleteArticle }
}
