import { beforeEach, describe, expect, test } from '@jest/globals'
import { RUNNER, SNEAKERS } from '@/tests/constants'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()

mockCacheLife()
mockConnection()

const { getCatalogMetadata } = await import('./catalog-metadata.api')

const OWN_TEXTS = { title: 'All pairs', description: 'Every pair we sell.' }

function answer(items: unknown[] = [RUNNER]) {
  const products = { total: 1, items }
  const pageTitles = [{ page: 'CATALOG', ...OWN_TEXTS }]

  query.mockResolvedValue({
    data: { categories: [SNEAKERS], products, pageTitles },
  })
}

function readMetadata(
  searchParams: Record<string, string | string[]>,
  section?: string,
) {
  return getCatalogMetadata({
    params: Promise.resolve(section ? { section } : {}),
    searchParams: Promise.resolve(searchParams),
  })
}

beforeEach(() => answer())

describe('getCatalogMetadata', () => {
  test('names the catalog, its description and its address', async () => {
    const metadata = await readMetadata({})

    expect(metadata).toMatchObject({
      ...OWN_TEXTS,
      alternates: { canonical: '/catalog' },
    })
  })

  test.each([
    [{}, 'men', "Men's", '/catalog/men'],
    [{ page: '1', utm_source: 'mail' }, 'sale', 'Sale', '/catalog/sale'],
    [{ page: '2' }, 'men', "Men's, page 2", '/catalog/men?page=2'],
    [
      { category: 'sneakers' },
      undefined,
      'Sneakers',
      '/catalog?category=sneakers',
    ],
    [
      { utm: 'x', page: '3', category: 'sneakers' },
      undefined,
      'Sneakers, page 3',
      '/catalog?category=sneakers&page=3',
    ],
    [{ category: 'sandals' }, undefined, OWN_TEXTS.title, '/catalog'],
    [{ sort: 'newest', size: 'huge' }, undefined, OWN_TEXTS.title, '/catalog'],
  ])(
    'gives %j of the section %s one address',
    async (searchParams, section, title, path) => {
      const metadata = await readMetadata(searchParams, section)

      expect(metadata).toMatchObject({
        title,
        alternates: { canonical: path },
      })
      expect(metadata.robots).toBeUndefined()
    },
  )

  test.each([
    [{ search: 'runner' }, undefined],
    [{ size: '42' }, undefined],
    [{ color: 'Black' }, 'men'],
    [{ material: 'Knit' }, undefined],
    [{ minPrice: '10' }, undefined],
    [{ maxPrice: '90' }, undefined],
    [{ sort: 'price-asc' }, undefined],
    [{ pageSize: '9' }, undefined],
    [{ category: 'sneakers' }, 'men'],
  ])(
    'keeps %j of the section %s out of search engines',
    async (searchParams, section) => {
      const metadata = await readMetadata(searchParams, section)

      expect(metadata.robots).toEqual({ index: false, follow: true })
      expect(metadata.alternates).toBeUndefined()
    },
  )

  test('names a search without the words of the person', async () => {
    const metadata = await readMetadata({ search: 'runner' })

    expect(metadata.title).toBe('Catalog search')
  })

  test('keeps a page past the last one out of search engines', async () => {
    answer([])

    const metadata = await readMetadata({ page: '9' })

    expect(metadata.robots).toEqual({ index: false, follow: true })
  })

  test('says nothing when the category cannot be checked', async () => {
    query.mockRejectedValue(new TypeError('fetch failed'))

    const metadata = await readMetadata({ category: 'sneakers' })

    expect(metadata).toEqual({})
  })

  test('leads to the 404 page for an unknown section', async () => {
    const metadata = readMetadata({}, 'sandals')

    await expect(metadata).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
  })
})
