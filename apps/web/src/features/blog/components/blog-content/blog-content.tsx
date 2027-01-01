import { NewsletterCard } from '@/features/newsletter'
import { getArticles, getArticleTopics } from '../../api'
import { getTopicLinks, readBlogAddress, toArticlesInput } from '../../utils'
import type { BlogScreenProps } from '../../types'
import { ArticleResults } from '../article-results'
import { TopicMenu } from '../topic-menu'
import styles from '../../styles/blog-layout.module.css'

export async function BlogContent({ searchParams }: BlogScreenProps) {
  const query = await searchParams

  const address = readBlogAddress(query)

  const [topics, articles] = await Promise.all([
    getArticleTopics(),
    getArticles(toArticlesInput(address)),
  ])

  return (
    <div className={styles.layout}>
      {topics && (
        <TopicMenu
          links={getTopicLinks(topics, address.topic)}
          className={styles.topics}
        />
      )}
      <ArticleResults address={address} articles={articles} />
      <div className={styles.newsletter}>
        <NewsletterCard />
      </div>
    </div>
  )
}
