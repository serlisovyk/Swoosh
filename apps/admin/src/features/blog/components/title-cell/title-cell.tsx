import { Thumbnail } from '@/shared/components'
import { readEnv } from '@/shared/config'
import { toArticleState } from '../../utils'
import { ARTICLE_STATE } from '../../constants'
import type { ArticleCellProps } from '../../types'
import styles from './title-cell.module.css'

export function TitleCell({ article }: ArticleCellProps) {
  const { title, slug, publishedAt, cover } = article
  const { webUrl } = readEnv()

  const isOnSite = toArticleState(publishedAt) === ARTICLE_STATE.PUBLISHED

  return (
    <div className={styles.article}>
      <Thumbnail url={cover?.sizes[0]?.url} />
      {isOnSite && (
        <a
          href={`${webUrl}/blog/${slug}`}
          target="_blank"
          rel="noreferrer"
          className={styles.link}
        >
          {title}
        </a>
      )}
      {!isOnSite && <span className={styles.title}>{title}</span>}
    </div>
  )
}
