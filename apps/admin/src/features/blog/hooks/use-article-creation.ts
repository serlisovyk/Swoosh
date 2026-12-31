import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router'
import { toast } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import { useShownRef } from '@/shared/hooks'
import { useCreateArticleMutation } from '../queries'
import { toArticleInput, toSavingRefusal } from '../utils'
import {
  DRAFT_SAVED_MESSAGE,
  PUBLISH_ACTION,
  PUBLISHED_MESSAGE,
} from '../constants'
import type { ArticleCreating, ArticleFormValues } from '../types'

export function useArticleCreation({
  cover,
  textPhotos,
  onCreated,
}: ArticleCreating) {
  const navigate = useNavigate()
  const { createArticle } = useCreateArticleMutation()

  const isShownRef = useShownRef()

  async function create(
    values: ArticleFormValues,
    _captchaToken: string,
    action?: string,
  ) {
    const isPublishing = action === PUBLISH_ACTION.value

    if (!cover.check()) return

    try {
      const article = await createArticle({
        ...toArticleInput(values),
        ...cover.toCoverChange(),
        publish: isPublishing,
      })

      if (!article) return

      toast.success(isPublishing ? PUBLISHED_MESSAGE : DRAFT_SAVED_MESSAGE)

      if (!isShownRef.current) return

      flushSync(onCreated)
      await navigate(ROUTES.ARTICLE(article.id), { replace: true })
    } catch (error) {
      const isShownAtCover = cover.takeRefusal(error)

      const refusal = toSavingRefusal(error, {
        text: values.text,
        isUnsaved: textPhotos.isUnsaved,
      })

      const isAtTextToo = refusal.fields?.text

      if (isShownAtCover && !isAtTextToo) return

      return refusal
    }
  }

  return { create }
}
