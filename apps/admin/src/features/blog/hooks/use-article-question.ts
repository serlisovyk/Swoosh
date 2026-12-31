import { useState } from 'react'
import { flushSync } from 'react-dom'
import { useApolloClient } from '@apollo/client/react'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast, useOpen } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { focusNeighbour } from '@/shared/list'
import { focusPublicationButton, toDeleteButtonId } from '../utils'
import {
  ARTICLE_ACTION,
  ARTICLE_QUESTIONS,
  GONE_MESSAGE,
  RESULTS_ID,
} from '../constants'
import type {
  ArticleAction,
  ArticleRow,
  AskedArticle,
  ReloadArticles,
} from '../types'
import { useArticleSending } from './use-article-sending'

export function useArticleQuestion(
  articles: ArticleRow[],
  reload: ReloadArticles,
) {
  const client = useApolloClient()
  const { send } = useArticleSending()
  const { isOpen, open, close } = useOpen()

  const [asked, setAsked] = useState<AskedArticle>()
  const [errorMessage, setErrorMessage] = useState<string>()
  const [isSending, setIsSending] = useState(false)

  function ask(action: ArticleAction, article: ArticleRow) {
    setAsked({ action, article })
    setErrorMessage(undefined)
    open()
  }

  function cancel() {
    if (!isSending) close()
  }

  function leave(removed: ArticleRow) {
    focusNeighbour(articles, removed.id, toDeleteButtonId, RESULTS_ID)

    client.cache.evict({ id: client.cache.identify(removed) })
    client.cache.gc()
  }

  async function finish(
    message: string,
    article: ArticleRow,
    isRemoved: boolean,
  ) {
    await reload()
    toast.success(message)
    flushSync(close)

    if (isRemoved) leave(article)
    else focusPublicationButton(article.id)
  }

  async function confirm() {
    if (!asked || isSending) return

    const { action, article } = asked

    const { doneMessage } = ARTICLE_QUESTIONS[action]

    setIsSending(true)
    setErrorMessage(undefined)

    try {
      await send(action, article.id)

      const isRemoved = action === ARTICLE_ACTION.DELETE

      await finish(doneMessage, article, isRemoved)
    } catch (error) {
      const { code, message } = toApiFailure(error)

      if (code === API_FAILURE_CODE.NOT_FOUND) {
        await finish(GONE_MESSAGE, article, true)
      } else {
        setErrorMessage(message)
      }
    }

    setIsSending(false)
  }

  return { isOpen, asked, errorMessage, isSending, ask, cancel, close, confirm }
}
