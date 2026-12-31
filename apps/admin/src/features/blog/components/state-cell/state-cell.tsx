import { StatusDot } from '@/shared/components'
import { toArticleState } from '../../utils'
import { STATE_LABELS, STATE_TONES } from '../../constants'
import type { ArticleCellProps } from '../../types'

export function StateCell({ article }: ArticleCellProps) {
  const state = toArticleState(article.publishedAt)

  return <StatusDot tone={STATE_TONES[state]}>{STATE_LABELS[state]}</StatusDot>
}
