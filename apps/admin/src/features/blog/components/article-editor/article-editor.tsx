import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { UnsavedGuard } from '@/shared/components'
import {
  NewestVersionButton,
  OVERWRITE_ACTION,
  useNewestVersion,
} from '@/shared/conflict'
import { usePhotoPolling } from '@/shared/photos'
import {
  useArticleConflict,
  useArticleCover,
  useArticleSaving,
  useTextPhotos,
} from '../../hooks'
import { useLoadArticle } from '../../queries'
import { toArticleState, toFormValues } from '../../utils'
import {
  ARTICLE_STATE,
  DRAFT_BUTTONS,
  PUBLISHED_BUTTONS,
  PUBLISHED_NOTE,
} from '../../constants'
import type { ArticleDetails, ArticleEditorProps } from '../../types'
import { ArticleForm } from '../article-form'
import { ArticleStateLine } from '../article-state-line'

export function ArticleEditor({
  base,
  article,
  onBaseChange,
}: ArticleEditorProps) {
  const stateRef = useRef<HTMLParagraphElement>(null)

  const [isDirty, setIsDirty] = useState(false)

  const cover = useArticleCover(base, article)
  const textPhotos = useTextPhotos([...base.photos, ...article.photos])
  const conflict = useArticleConflict(base.id)
  const { loadArticle } = useLoadArticle()

  const photos = [...(article.cover ? [article.cover] : []), ...article.photos]

  usePhotoPolling(photos, () => loadArticle(base.id))

  function focusStateIfLost() {
    if (document.activeElement === document.body) stateRef.current?.focus()
  }

  function handleSaved(saved: ArticleDetails) {
    cover.follow(
      base.cover ? [base.cover] : [],
      saved.cover ? [saved.cover] : [],
    )
    onBaseChange(saved)
    queueMicrotask(focusStateIfLost)
  }

  function handleShown(newest: ArticleDetails) {
    flushSync(() => {
      cover.reset(newest.cover ? [newest.cover] : [])
      onBaseChange(newest)
    })
    stateRef.current?.focus()
  }

  const newestVersion = useNewestVersion(conflict, handleShown)

  const { isSaving, save } = useArticleSaving({
    base,
    cover,
    textPhotos,
    conflict,
    onSaved: handleSaved,
  })

  const state = toArticleState(article.publishedAt)
  const isDraft = state === ARTICLE_STATE.DRAFT

  const buttons = isDraft ? DRAFT_BUTTONS : PUBLISHED_BUTTONS
  const submitActions = isDraft ? DRAFT_BUTTONS.submitActions : []
  const overwriting = conflict.conflict ? [OVERWRITE_ACTION] : []
  const hasUnsaved = isDirty || cover.hasChanges

  return (
    <>
      {state === ARTICLE_STATE.PUBLISHED && <p>{PUBLISHED_NOTE}</p>}
      <ArticleForm
        {...buttons}
        formKey={newestVersion.formKey}
        submitActions={[...submitActions, ...overwriting]}
        article={article}
        cover={cover}
        textPhotos={textPhotos}
        defaultValues={toFormValues(base)}
        panel={{
          state: <ArticleStateLine ref={stateRef} article={article} />,
          afterSubmit: conflict.conflict && (
            <NewestVersionButton
              isReading={newestVersion.isReading}
              isDisabled={isSaving}
              onShow={newestVersion.show}
            />
          ),
        }}
        onDirtyChange={setIsDirty}
        isBusy={newestVersion.isReading}
        onSubmit={save}
      />
      <UnsavedGuard hasUnsaved={hasUnsaved} />
    </>
  )
}
