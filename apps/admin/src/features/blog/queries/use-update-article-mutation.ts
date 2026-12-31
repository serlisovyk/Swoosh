import { useMutation } from '@apollo/client/react'
import {
  UpdateArticleDocument,
  type UpdateArticleInput,
} from '@/shared/graphql/generated'

export function useUpdateArticleMutation() {
  const [sendChanges] = useMutation(UpdateArticleDocument)

  async function updateArticle(id: string, input: UpdateArticleInput) {
    const { data } = await sendChanges({ variables: { id, input } })

    return data?.updateArticle
  }

  return { updateArticle }
}
