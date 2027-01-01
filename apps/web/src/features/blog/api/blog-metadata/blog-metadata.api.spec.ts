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

const OWN_TEXTS = { title: 'News of sneakers', description: 'What we write.' }

function answer(items: unknown[] = [TIPS_ARTICLE]) {
  const pageTitles = [{ page: 'BLOG', ...OWN_TEXTS }]

  query.mockResolvedValue({
    data: { articles: { total: 1, items }, pageTitles },
  })
}

beforeEach(() => answer())

describe('getBlogMetadata', () => {
  test('names the blog, its description and its address', async () => {
    const metadata = await readMetadata({})

    expect(metadata).toMatchObject({
      ...OWN_TEXTS,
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
    [{ topic: 'sandals', page: '1' }, OWN_TEXTS.title, '/blog'],
  ])('gives %j one address', async (searchParams, title, path) => {
    const metadata = await readMetadata(searchParams)

    expect(metadata).toMatchObject({ title, alternates: { canonical: path } })
    expect(metadata.robots).toBeUndefined()
  })

  test.each([
    [{ topic: 'tips' }, 'Blog: Tips'],
    [{ page: '2' }, 'Blog, page 2'],
  ])(
    'gives %j its own title and the description of the blog',
    async (params, title) => {
      const metadata = await readMetadata(params)

      expect(metadata).toMatchObject({
        title,
        description: OWN_TEXTS.description,
      })
    },
  )

  test('keeps a page past the last one out of search engines', async () => {
    answer([])

    const metadata = await readMetadata({ page: '9' })

    expect(metadata.robots).toEqual({ index: false, follow: true })
    expect(metadata.alternates).toBeUndefined()
  })
})
