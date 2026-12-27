import { Slider } from '@swoosh/ui'
import { ArticleCard, getArticles } from '@/features/blog'
import { SliderHeader } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import {
  LATEST_ARTICLES_COUNT,
  LATEST_ARTICLES_HEADING,
} from '../../../constants'
import rowStyles from '../../../styles/article-row.module.css'
import styles from './recent-articles.module.css'

export async function RecentArticles() {
  const latestArticles = await getArticles({
    page: 1,
    pageSize: LATEST_ARTICLES_COUNT,
  })

  if (!latestArticles || latestArticles.items.length === 0) return

  return (
    <section className={rowStyles.section}>
      <div className={rowStyles.content}>
        <Slider
          aria-label={LATEST_ARTICLES_HEADING}
          className={styles.slider}
          hasDashes
          heading={
            <SliderHeader
              heading={LATEST_ARTICLES_HEADING}
              viewAllHref={ROUTES.BLOG}
            />
          }
        >
          {latestArticles.items.map((article) => (
            <div key={article.id} className={styles.slide}>
              <ArticleCard article={article} headingLevel={3} hasSummary />
            </div>
          ))}
        </Slider>
      </div>
    </section>
  )
}
