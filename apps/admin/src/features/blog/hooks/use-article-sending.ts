import {
  useDeleteArticleMutation,
  usePublishArticleMutation,
  useWithdrawArticleMutation,
} from '../queries'
import { ARTICLE_ACTION } from '../constants'
import type { ArticleAction } from '../types'

export function useArticleSending() {
  const { publishArticle } = usePublishArticleMutation()
  const { withdrawArticle } = useWithdrawArticleMutation()
  const { deleteArticle } = useDeleteArticleMutation()

  const senders = {
    [ARTICLE_ACTION.PUBLISH]: publishArticle,
    [ARTICLE_ACTION.WITHDRAW]: withdrawArticle,
    [ARTICLE_ACTION.DELETE]: deleteArticle,
  }

  function send(action: ArticleAction, id: string) {
    return senders[action](id)
  }

  return { send }
}
