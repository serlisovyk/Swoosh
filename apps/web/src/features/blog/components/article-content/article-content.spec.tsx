import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import { ARTICLE_TOPIC_COUNTS, TIPS_ARTICLE } from '@/tests/constants'
import { createSessionWrapper, mockNextImage } from '@/tests/utils'

const getArticle = jest.fn<(slug: string) => Promise<unknown>>()
const getArticleTopics = jest.fn<() => Promise<unknown>>()

jest.unstable_mockModule('../../api', () => ({
  getArticle,
  getArticleTopics,
}))

await mockNextImage()

const { ArticleContent } = await import('./article-content')

const wrapper = createSessionWrapper()

async function renderContent() {
  render(
    await ArticleContent({
      params: Promise.resolve({ slug: 'white-soles' }),
    }),
    { wrapper },
  )
}

beforeEach(() => {
  getArticle.mockResolvedValue(TIPS_ARTICLE)
  getArticleTopics.mockResolvedValue(ARTICLE_TOPIC_COUNTS)
})

describe('ArticleContent', () => {
  test('shows the article of the address under its title', async () => {
    await renderContent()

    const breadcrumbs = screen.getByRole('navigation', { name: 'Breadcrumbs' })
    const items = within(breadcrumbs).getAllByRole('listitem')

    expect(getArticle).toHaveBeenLastCalledWith('white-soles')
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'Keeping white soles white',
    )
    expect(items.map((item) => item.textContent)).toEqual([
      'Swoosh Store',
      'Blog',
      'Keeping white soles white',
    ])
    expect(screen.getByText('August 27, 2026')).toBeTruthy()
    expect(screen.getByText('Take the laces out first.')).toBeTruthy()
    expect(
      screen.getByRole('img', { name: 'White sneakers on a mat' }),
    ).toBeTruthy()
  })

  test('leads to the topic of the article and marks it beside', async () => {
    await renderContent()

    const badge = screen.getByRole('link', { name: 'Tips' })
    const topics = screen.getByRole('navigation', { name: 'Topics' })
    const marked = within(topics).getByRole('link', { name: 'Tips 6' })

    expect(badge.getAttribute('href')).toBe('/blog?topic=tips')
    expect(marked.getAttribute('aria-current')).toBe('true')
  })

  test('tells that the article cannot be read', async () => {
    getArticle.mockResolvedValue(undefined)

    await renderContent()

    expect(screen.getByRole('alert').textContent).toBe(
      'The article could not be loaded.',
    )
  })
})
