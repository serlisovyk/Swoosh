import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useNewestVersion } from '@/shared/conflict'
import { usePhotoPolling } from '@/shared/photos'
import { useLoadArticle } from '../queries'
import type { ArticleDetails, ArticleEditorProps } from '../types'
import { useArticleConflict } from './use-article-conflict'
import { useArticleCover } from './use-article-cover'
import { useArticleSaving } from './use-article-saving'
import { useTextPhotos } from './use-text-photos'

export function useArticleEditor({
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

  const hasUnsaved = isDirty || cover.hasChanges

  return {
    stateRef,
    cover,
    textPhotos,
    conflict,
    newestVersion,
    isSaving,
    hasUnsaved,
    save,
    setIsDirty,
  }
}
