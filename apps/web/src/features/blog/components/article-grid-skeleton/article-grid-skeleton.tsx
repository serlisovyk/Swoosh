import { Skeleton } from '@swoosh/ui'
import { SKELETON_ARTICLE_KEYS } from '../../constants'
import layoutStyles from '../../styles/blog-layout.module.css'
import styles from './article-grid-skeleton.module.css'

export function ArticleGridSkeleton() {
  return (
    <div className={layoutStyles.layout}>
      <ul
        className={layoutStyles.cards}
        aria-label="Loading articles"
        aria-busy="true"
      >
        {SKELETON_ARTICLE_KEYS.map((key) => (
          <li key={key}>
            <Skeleton className={styles.card} />
          </li>
        ))}
      </ul>
    </div>
  )
}
