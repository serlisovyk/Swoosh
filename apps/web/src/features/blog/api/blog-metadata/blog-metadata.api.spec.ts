import { beforeEach, describe, expect, test } from '@jest/globals'
import { TIPS_ARTICLE } from '@/tests/constants'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()

mockCacheLife()
mockConnection()

const { getBlogMetadata } = await import('./blog-metadata.api')

function readMetadata(searchParams: Record<string, string>) {
  return getBlogMetadata(Promise.resolve(searchParams))
}

beforeEach(
  () =>
    void query.mockResolvedValue({
      data: { articles: { total: 1, items: [TIPS_ARTICLE] } },
    }),
)

describe('getBlogMetadata', () => {
  test('names the blog, its description and its address', async () => {
    const metadata = await readMetadata({})

    expect(metadata).toMatchObject({
      title: 'Blog',
      description: 'News, articles, tips and reviews about sneakers.',
      alternates: { canonical: '/blog' },
    })
  })

  test.each([
    [{ topic: 'tips' }, 'Blog: Tips', '/blog?topic=tips'],
    [
      { utm: 'x', page: '2', topic: 'news' },
      'Blog: News, page 2',
      '/blog?topic=news&page=2',
    ],
    [{ topic: 'sandals', page: '1' }, 'Blog', '/blog'],
  ])('gives %j one address', async (searchParams, title, path) => {
    const metadata = await readMetadata(searchParams)

    expect(metadata).toMatchObject({ title, alternates: { canonical: path } })
    expect(metadata.robots).toBeUndefined()
  })

  test('keeps a page past the last one out of search engines', async () => {
    query.mockResolvedValue({ data: { articles: { total: 1, items: [] } } })

    const metadata = await readMetadata({ page: '9' })

    expect(metadata.robots).toEqual({ index: false, follow: true })
    expect(metadata.alternates).toBeUndefined()
  })
})
