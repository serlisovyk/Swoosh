import Link from 'next/link'
import { formatDate } from '@swoosh/shared'
import { Badge, Heading } from '@swoosh/ui'
import { NewsletterCard } from '@/features/newsletter'
import { JsonLd, PageBreadcrumbs } from '@/shared/components'
import { HOME_LINK } from '@/shared/constants'
import { getArticle, getArticleTopics } from '../../api'
import { getBlogHref, getTopicLinks, toArticleData } from '../../utils'
import { ARTICLE_PHOTO_SIZES, BLOG_LINK, BLOG_TOPICS } from '../../constants'
import type { ArticleScreenProps } from '../../types'
import { ArticlePhoto } from '../article-photo'
import { ArticleText } from '../article-text'
import { TopicMenu } from '../topic-menu'
import styles from './article-content.module.css'

export async function ArticleContent({ params }: ArticleScreenProps) {
  const { slug } = await params

  const [article, topics] = await Promise.all([
    getArticle(slug),
    getArticleTopics(),
  ])

  if (!article) {
    return (
      <p className={styles.message} role="alert">
        The article could not be loaded.
      </p>
    )
  }

  const { title, topic, publishedAt, cover, text, photos } = article

  const topicHref = getBlogHref({ topic, page: 1 })

  return (
    <>
      <JsonLd data={toArticleData(article, slug)} />
      <PageBreadcrumbs links={[HOME_LINK, BLOG_LINK]} current={title} />
      <div className={styles.layout}>
        <article className={styles.article}>
          <Heading level={1}>{title}</Heading>
          <div className={styles.facts}>
            <Link href={topicHref} className={styles.topic}>
              <Badge variant="frost">{BLOG_TOPICS[topic].label}</Badge>
            </Link>
            {publishedAt && (
              <time className={styles.date} dateTime={publishedAt}>
                {formatDate(publishedAt)}
              </time>
            )}
          </div>
          <ArticlePhoto
            photo={cover}
            sizes={ARTICLE_PHOTO_SIZES.ARTICLE}
            className={styles.cover}
            isEager
          />
          <ArticleText text={text} photos={photos} />
        </article>
        {topics && (
          <TopicMenu
            links={getTopicLinks(topics, topic)}
            className={styles.topics}
          />
        )}
        <div className={styles.newsletter}>
          <NewsletterCard />
        </div>
      </div>
    </>
  )
}
