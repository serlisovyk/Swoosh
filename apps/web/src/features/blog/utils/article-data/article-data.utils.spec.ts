import { describe, expect, test } from '@jest/globals'
import { TIPS_ARTICLE } from '@/tests/constants'
import { toArticleData } from './article-data.utils'

describe('toArticleData', () => {
  test('describes an article with its cover and date', () => {
    const data = toArticleData(TIPS_ARTICLE, 'white-soles')

    expect(data).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: 'Keeping white soles white',
      description: 'How to clean the soles and keep them clean.',
      url: 'http://localhost:3100/blog/white-soles',
      image: [TIPS_ARTICLE.cover?.sizes.at(-1)?.url],
      datePublished: '2026-08-27T09:00:00.000Z',
      author: { '@type': 'Organization', name: 'Swoosh Store' },
    })
  })

  test('names no picture and no date that the article has not', () => {
    const article = { ...TIPS_ARTICLE, cover: null, publishedAt: null }

    const data = toArticleData(article, 'white-soles')

    expect(data.image).toEqual([])
    expect(data).not.toHaveProperty('datePublished')
  })
})
