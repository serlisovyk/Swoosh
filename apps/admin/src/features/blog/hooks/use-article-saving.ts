import { useState } from 'react'
import { flushSync } from 'react-dom'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { OVERWRITE_ACTION } from '@/shared/conflict'
import { NO_CHANGES_MESSAGE } from '@/shared/constants'
import { useUpdateArticleMutation } from '../queries'
import {
  toArticleChanges,
  toDoneMessage,
  toFormValues,
  toSavingRefusal,
} from '../utils'
import { CONFLICT_MESSAGE, PUBLISH_ACTION } from '../constants'
import type { ArticleFormValues, ArticleSaving } from '../types'

export function useArticleSaving({
  base,
  cover,
  textPhotos,
  conflict,
  onSaved,
}: ArticleSaving) {
  const [isSaving, setIsSaving] = useState(false)

  const { updateArticle } = useUpdateArticleMutation()

  async function refuse(error: unknown, text: string, isPublishing: boolean) {
    const isShownAtCover = cover.takeRefusal(error)

    const { fields } = toApiFailure(error)

    if (fields?.version === FIELD_ERROR_CODE.CHANGED) {
      await conflict.open(isPublishing)

      return { message: CONFLICT_MESSAGE, fields }
    }

    const refusal = toSavingRefusal(error, {
      text,
      isUnsaved: textPhotos.isUnsaved,
    })

    const isAtTextToo = refusal.fields?.text

    if (isShownAtCover && !isAtTextToo) return

    return refusal
  }

  async function send(
    values: ArticleFormValues,
    isPublishing: boolean,
    isOverwriting: boolean,
  ) {
    const changes = toArticleChanges(values, base)
    const publication = isPublishing ? { publish: true } : {}

    try {
      const newest = isOverwriting ? await conflict.loadNewest() : undefined

      const saved = await updateArticle(base.id, {
        ...changes,
        ...cover.toCoverChange(),
        ...publication,
        version: (newest ?? base).version,
      })

      if (!saved) return

      flushSync(() => {
        conflict.close()
        onSaved(saved)
      })
      toast.success(toDoneMessage(saved, isPublishing))

      return { savedValues: toFormValues(saved) }
    } catch (error) {
      return refuse(error, values.text, isPublishing)
    }
  }

  async function save(
    values: ArticleFormValues,
    _captchaToken: string,
    action?: string,
  ) {
    const isOverwriting = action === OVERWRITE_ACTION.value
    const wasPublishing = Boolean(conflict.conflict?.isPublishing)
    const isPublishAsked = action === PUBLISH_ACTION.value
    const isPublishing = isOverwriting ? wasPublishing : isPublishAsked

    const hasFieldChanges =
      Object.keys(toArticleChanges(values, base)).length > 0
    const hasChanges = hasFieldChanges || cover.hasChanges

    if (!hasChanges && !isPublishing) {
      toast.success(NO_CHANGES_MESSAGE)

      return { savedValues: toFormValues(base) }
    }

    if (!cover.check()) return

    setIsSaving(true)

    const answer = await send(values, isPublishing, isOverwriting)

    setIsSaving(false)

    return answer
  }

  return { isSaving, save }
}
