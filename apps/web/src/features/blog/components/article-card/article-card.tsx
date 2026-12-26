import Link from 'next/link'
import { formatDate } from '@swoosh/shared'
import { Badge, Heading } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import { ARTICLE_PHOTO_SIZES, BLOG_TOPICS } from '../../constants'
import type { ArticleCardProps } from '../../types'
import { ArticlePhoto } from '../article-photo'
import styles from './article-card.module.css'

export function ArticleCard({
  article,
  isPhotoEager = false,
}: ArticleCardProps) {
  const { slug, title, topic, publishedAt, cover } = article

  return (
    <article className={styles.card}>
      <ArticlePhoto
        photo={cover}
        sizes={ARTICLE_PHOTO_SIZES.CARD}
        className={styles.cover}
        isEager={isPhotoEager}
      />
      <Badge variant="frost">{BLOG_TOPICS[topic].label}</Badge>
      <Heading level={2} className={styles.title}>
        <Link className={styles.link} href={ROUTES.ARTICLE(slug)}>
          {title}
        </Link>
      </Heading>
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
