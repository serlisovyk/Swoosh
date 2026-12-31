import { useMutation } from '@apollo/client/react'
import {
  CreateArticleDocument,
  type ArticleInput,
} from '@/shared/graphql/generated'

export function useCreateArticleMutation() {
  const [sendArticle] = useMutation(CreateArticleDocument)

  async function createArticle(input: ArticleInput) {
    const { data } = await sendArticle({ variables: { input } })

    return data?.createArticle
  }

  return { createArticle }
}
