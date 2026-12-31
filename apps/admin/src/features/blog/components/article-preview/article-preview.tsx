import { MarkdownText } from '@swoosh/ui'
import { useSettledText, useSteadyPhotoIds } from '../../hooks'
import type { ArticlePreviewProps } from '../../types'
import { PreviewLink } from './preview-link'
import { PreviewPicture } from './preview-picture'

export function ArticlePreview({ text, sources }: ArticlePreviewProps) {
  const settledText = useSettledText(text)

  const shownIds = useSteadyPhotoIds(settledText)

  function renderPicture(address: string) {
    const source = sources.get(address)

    if (!source || !shownIds.includes(address)) return

    return <PreviewPicture source={source} />
  }

  return (
    <MarkdownText
      text={settledText}
      renderLink={(link) => <PreviewLink {...link} />}
      renderPicture={renderPicture}
    />
  )
}
