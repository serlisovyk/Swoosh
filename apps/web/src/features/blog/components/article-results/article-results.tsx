import Link from 'next/link'
import { Pagination } from '@swoosh/ui'
import { getBlogHref } from '../../utils'
import { ARTICLES_PAGE_SIZE, EAGER_ARTICLES } from '../../constants'
import type { ArticleResultsProps } from '../../types'
import { ArticleCard } from '../article-card'
import { PastLastPage } from './past-last-page'
import styles from '../../styles/blog-layout.module.css'

export function ArticleResults({ address, articles }: ArticleResultsProps) {
  if (!articles) {
    return (
      <p className={styles.message} role="alert">
        The articles could not be loaded.
      </p>
    )
  }

  if (articles.total === 0) {
    const emptyText = address.topic
      ? 'No articles in this topic yet.'
      : 'No articles here yet.'

    return <p className={styles.message}>{emptyText}</p>
  }

  if (articles.items.length === 0) return <PastLastPage address={address} />

  const totalPages = Math.ceil(articles.total / ARTICLES_PAGE_SIZE)

  return (
    <div className={styles.results}>
      <ul className={styles.cards}>
        {articles.items.map((article, index) => (
          <li key={article.id} className={styles.card}>
            <ArticleCard
              article={article}
              isPhotoEager={index < EAGER_ARTICLES}
            />
          </li>
        ))}
      </ul>
      <Pagination
        as={Link}
        currentPage={address.page}
        totalPages={totalPages}
        getHref={(page) => getBlogHref({ ...address, page })}
        className={styles.pagination}
      />
    </div>
  )
}
