import Link from 'next/link'
import { formatDate } from '@swoosh/shared'
import { Badge, Heading, Icon } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import { ARTICLE_PHOTO_SIZES, BLOG_TOPICS } from '../../constants'
import type { ArticleCardProps } from '../../types'
import { ArticlePhoto } from '../article-photo'
import styles from './article-card.module.css'

export function ArticleCard({
  article,
  isPhotoEager = false,
  headingLevel = 2,
  hasSummary = false,
}: ArticleCardProps) {
  const { slug, title, summary, topic, publishedAt, cover } = article

  return (
    <article className={styles.card}>
      <ArticlePhoto
        photo={cover}
        sizes={ARTICLE_PHOTO_SIZES.CARD}
        className={styles.cover}
        isEager={isPhotoEager}
      />
      <Badge variant="frost">{BLOG_TOPICS[topic].label}</Badge>
      <Heading level={headingLevel} className={styles.title}>
        <Link className={styles.link} href={ROUTES.ARTICLE(slug)}>
          {title}
        </Link>
      </Heading>
      {hasSummary && (
        <p className={styles.summary}>
          <Icon name="plus" />
          <span className={styles.summaryText}>{summary}</span>
        </p>
      )}
      <div className={styles.foot}>
        <span className={styles.more} aria-hidden="true">
          Read more
        </span>
        {publishedAt && (
          <time className={styles.date} dateTime={publishedAt}>
            {formatDate(publishedAt)}
          </time>
        )}
      </div>
    </article>
  )
}
