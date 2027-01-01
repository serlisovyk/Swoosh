import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import { SITE_PAGE, SITE_PAGE_TEXTS, type SitePage } from '@swoosh/shared'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()

mockCacheLife()
mockConnection()

const home = await import('./page')

const about = await import('./about/page')

const delivery = await import('./delivery/page')

const contacts = await import('./contacts/page')

const customOrder = await import('./custom-order/page')

const privacy = await import('./privacy/page')

const catalog = await import('./catalog/page')

const blog = await import('./blog/page')

function readCatalogMetadata() {
  return catalog.generateMetadata({
    params: Promise.resolve({}),
    searchParams: Promise.resolve({}),
  })
}

function readBlogMetadata() {
  return blog.generateMetadata({
    params: Promise.resolve({}),
    searchParams: Promise.resolve({}),
  })
}

const PAGES = [
  ['/', SITE_PAGE.HOME, home.generateMetadata],
  ['/about', SITE_PAGE.ABOUT, about.generateMetadata],
  ['/delivery', SITE_PAGE.DELIVERY, delivery.generateMetadata],
  ['/contacts', SITE_PAGE.CONTACTS, contacts.generateMetadata],
  ['/custom-order', SITE_PAGE.CUSTOM_ORDER, customOrder.generateMetadata],
  ['/privacy', SITE_PAGE.PRIVACY, privacy.generateMetadata],
  ['/catalog', SITE_PAGE.CATALOG, readCatalogMetadata],
  ['/blog', SITE_PAGE.BLOG, readBlogMetadata],
] as const

const OWN = { title: 'Own title', description: 'Own description.' }

function answer(page: SitePage, texts: typeof OWN) {
  query.mockResolvedValue({ data: { pageTitles: [{ page, ...texts }] } })
}

function toTitle(page: SitePage, title: string) {
  if (page === SITE_PAGE.HOME) return { absolute: `Swoosh Store | ${title}` }

  return title
}

beforeEach(() => void jest.spyOn(console, 'error').mockImplementation(() => {}))

describe.each(PAGES)('the metadata of %s', (path, page, generateMetadata) => {
  const code = SITE_PAGE_TEXTS[page]

  test.each([
    [OWN, OWN],
    [
      { title: OWN.title, description: '' },
      { title: OWN.title, description: code.description },
    ],
    [
      { title: '', description: OWN.description },
      { title: code.title, description: OWN.description },
    ],
    [{ title: '', description: '' }, code],
  ])('has for %j the texts %j', async (own, used) => {
    answer(page, own)

    const metadata = await generateMetadata()

    expect(metadata).toMatchObject({
      title: toTitle(page, used.title),
      description: used.description,
      alternates: { canonical: path },
      openGraph: { description: used.description },
    })
  })

  test('has the texts of the code while the API is silent', async () => {
    query.mockRejectedValue(new TypeError('fetch failed'))

    const metadata = await generateMetadata()

    expect(metadata).toMatchObject({
      title: toTitle(page, code.title),
      description: code.description,
    })
  })
})
