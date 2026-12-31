import { formatDate } from '@swoosh/shared'
import { SiteLink, StatusDot } from '@/shared/components'
import { toArticleState } from '../../utils'
import {
  ARTICLE_STATE,
  NEW_ARTICLE_STATE_LABEL,
  STATE_LABELS,
  STATE_TONES,
} from '../../constants'
import type { ArticleStateLineProps } from '../../types'
import styles from './article-state-line.module.css'

export function ArticleStateLine({ ref, article }: ArticleStateLineProps) {
  const publishedAt = article?.publishedAt ?? null
  const state = toArticleState(publishedAt)

  const label = article ? STATE_LABELS[state] : NEW_ARTICLE_STATE_LABEL
  const tone = article ? STATE_TONES[state] : 'grey'

  return (
    <div className={styles.line}>
      <p ref={ref} tabIndex={-1} className={styles.state}>
        <StatusDot tone={tone}>{label}</StatusDot>
        {publishedAt && <span> {formatDate(publishedAt)}</span>}
      </p>
      {article && state === ARTICLE_STATE.PUBLISHED && (
        <SiteLink path={`/blog/${article.slug}`}>View on the site</SiteLink>
      )}
    </div>
  )
}
