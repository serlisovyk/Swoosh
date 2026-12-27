import { beforeEach, describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { ArticlesDocument } from '@/shared/graphql/generated'
import { TIPS_PREVIEW } from '@/tests/constants'
import {
  mockCacheLife,
  mockConnection,
  mockNextImage,
  mockQuery,
  stubResizeObserver,
} from '@/tests/utils'

const query = mockQuery()

mockCacheLife()
mockConnection()

await mockNextImage()

const { RecentArticles } = await import('./recent-articles')

const ARTICLES = [
  { ...TIPS_PREVIEW, id: '2', slug: 'newer', title: 'Newer' },
  { ...TIPS_PREVIEW, id: '1', slug: 'older', title: 'Older' },
]

function giveArticles(items: unknown[]) {
  query.mockResolvedValue({
    data: { articles: { total: items.length, items } },
  })
}

describe('RecentArticles', () => {
  beforeEach(stubResizeObserver)

  test('shows the six newest in their order, one heading level down', async () => {
    giveArticles(ARTICLES)

    render(await RecentArticles())

    const section = screen.getByRole('heading', { level: 2 })
    const cards = screen.getAllByRole('heading', { level: 3 })

    expect(query).toHaveBeenLastCalledWith({
      query: ArticlesDocument,
      variables: { input: { page: 1, pageSize: 6 } },
    })
    expect(section.textContent).toBe('Latest articles')
    expect(cards.map((card) => card.textContent)).toEqual(['Newer', 'Older'])
    expect(screen.getByRole('list', { name: 'Latest articles' })).toBeTruthy()
  })

  test('leads to the blog and to each article', async () => {
    giveArticles(ARTICLES)

    render(await RecentArticles())

    const links = screen.getAllByRole('link')

    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/blog',
      '/blog/newer',
      '/blog/older',
    ])
  })

  test('shows nothing without an article', async () => {
    giveArticles([])

    const { container } = render(await RecentArticles())

    expect(container.innerHTML).toBe('')
  })

  test('shows nothing when the articles cannot be read', async () => {
    query.mockRejectedValue(new TypeError('fetch failed'))

    const { container } = render(await RecentArticles())

    expect(container.innerHTML).toBe('')
  })
})
