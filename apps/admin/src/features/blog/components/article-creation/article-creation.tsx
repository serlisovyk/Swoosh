import { useState } from 'react'
import { UnsavedGuard } from '@/shared/components'
import { useArticleCover, useArticleCreation, useTextPhotos } from '../../hooks'
import { toFormValues } from '../../utils'
import { DRAFT_BUTTONS } from '../../constants'
import { ArticleForm } from '../article-form'
import { ArticleStateLine } from '../article-state-line'

export function ArticleCreation() {
  const [isDirty, setIsDirty] = useState(false)
  const [isCreated, setIsCreated] = useState(false)

  const cover = useArticleCover()
  const textPhotos = useTextPhotos([])

  const { create } = useArticleCreation({
    cover,
    textPhotos,
    onCreated: () => setIsCreated(true),
  })

  const hasUnsaved = isDirty || cover.hasChanges

  return (
    <>
      <ArticleForm
        {...DRAFT_BUTTONS}
        article={undefined}
        cover={cover}
        textPhotos={textPhotos}
        defaultValues={toFormValues()}
        panel={{
          state: <ArticleStateLine article={undefined} />,
          afterSubmit: null,
        }}
        onDirtyChange={setIsDirty}
        onSubmit={create}
      />
      <UnsavedGuard hasUnsaved={hasUnsaved && !isCreated} />
    </>
  )
}
