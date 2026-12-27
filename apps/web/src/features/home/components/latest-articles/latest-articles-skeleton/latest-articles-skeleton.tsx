import { Skeleton } from '@swoosh/ui'
import { LATEST_ARTICLE_SKELETON_KEYS } from '../../../constants'
import rowStyles from '../../../styles/article-row.module.css'
import styles from './latest-articles-skeleton.module.css'

export function LatestArticlesSkeleton() {
  return (
    <div className={rowStyles.section}>
      <div className={rowStyles.content}>
        <Skeleton className={styles.heading} />
        <ul
          className={styles.row}
          aria-label="Loading articles"
          aria-busy="true"
        >
          {LATEST_ARTICLE_SKELETON_KEYS.map((key) => (
            <li key={key}>
              <Skeleton className={styles.card} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
