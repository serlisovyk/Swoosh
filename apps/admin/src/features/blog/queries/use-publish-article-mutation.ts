import { useMutation } from '@apollo/client/react'
import { PublishArticleDocument } from '@/shared/graphql/generated'

export function usePublishArticleMutation() {
  const [sendPublication] = useMutation(PublishArticleDocument)

  async function publishArticle(id: string) {
    await sendPublication({ variables: { id } })
  }

  return { publishArticle }
}
