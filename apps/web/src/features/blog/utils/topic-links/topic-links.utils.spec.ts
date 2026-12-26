import { describe, expect, test } from '@jest/globals'
import { ArticleTopic } from '@/shared/graphql/generated'
import { ARTICLE_TOPIC_COUNTS } from '@/tests/constants'
import { getTopicLinks } from './topic-links.utils'

describe('getTopicLinks', () => {
  test('adds the topics up for the list of all, which is marked', () => {
    const [all, news] = getTopicLinks(ARTICLE_TOPIC_COUNTS)

    expect(all).toEqual({
      label: 'All articles',
      href: '/blog',
      count: 18,
      isCurrent: true,
    })
    expect(news).toEqual({
      label: 'News',
      href: '/blog?topic=news',
      count: 7,
      isCurrent: false,
    })
  })

  test('marks the chosen topic alone', () => {
    const links = getTopicLinks(ARTICLE_TOPIC_COUNTS, ArticleTopic.TIPS)

    const marked = links.filter(({ isCurrent }) => isCurrent)

    expect(marked.map(({ label }) => label)).toEqual(['Tips'])
  })
})
