import { useMutation } from '@apollo/client/react'
import { WithdrawArticleDocument } from '@/shared/graphql/generated'

export function useWithdrawArticleMutation() {
  const [sendWithdrawal] = useMutation(WithdrawArticleDocument)

  async function withdrawArticle(id: string) {
    await sendWithdrawal({ variables: { id } })
  }

  return { withdrawArticle }
}
