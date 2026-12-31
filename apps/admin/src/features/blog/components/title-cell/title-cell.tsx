import { SiteLink, Thumbnail } from '@/shared/components'
import { toArticleState } from '../../utils'
import { ARTICLE_STATE } from '../../constants'
import type { ArticleCellProps } from '../../types'
import styles from './title-cell.module.css'

export function TitleCell({ article }: ArticleCellProps) {
  const { title, slug, publishedAt, cover } = article

  const isOnSite = toArticleState(publishedAt) === ARTICLE_STATE.PUBLISHED

  return (
    <div className={styles.article}>
      <Thumbnail url={cover?.sizes[0]?.url} />
      {isOnSite && (
        <SiteLink path={`/blog/${slug}`} className={styles.link}>
          {title}
        </SiteLink>
      )}
      {!isOnSite && <span className={styles.title}>{title}</span>}
    </div>
  )
}
