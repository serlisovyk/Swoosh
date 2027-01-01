import { UnsavedGuard } from '@/shared/components'
import { NewestVersionButton, OVERWRITE_ACTION } from '@/shared/conflict'
import { useArticleEditor } from '../../hooks'
import { toArticleState, toFormValues } from '../../utils'
import {
  ARTICLE_STATE,
  DRAFT_BUTTONS,
  PUBLISHED_BUTTONS,
  PUBLISHED_NOTE,
} from '../../constants'
import type { ArticleEditorProps } from '../../types'
import { ArticleForm } from '../article-form'
import { ArticleStateLine } from '../article-state-line'

export function ArticleEditor(props: ArticleEditorProps) {
  const { base, article } = props

  const {
    stateRef,
    cover,
    textPhotos,
    conflict,
    newestVersion,
    isSaving,
    hasUnsaved,
    save,
    setIsDirty,
  } = useArticleEditor(props)

  const state = toArticleState(article.publishedAt)
  const isDraft = state === ARTICLE_STATE.DRAFT

  const buttons = isDraft ? DRAFT_BUTTONS : PUBLISHED_BUTTONS
  const submitActions = isDraft ? DRAFT_BUTTONS.submitActions : []
  const overwriting = conflict.conflict ? [OVERWRITE_ACTION] : []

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
