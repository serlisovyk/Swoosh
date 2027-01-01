import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import { SITE_PAGE, SITE_PAGE_TEXTS } from '@swoosh/shared'
import { PageTitlesDocument } from '@/shared/graphql/generated'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()
const cacheLife = mockCacheLife()

mockConnection()

const { getPageTexts } = await import('./page-titles.api')

const OWN = { title: 'Our story', description: 'Why we sell sneakers.' }

const CODE = SITE_PAGE_TEXTS.ABOUT

function answer(texts: { title: string; description: string }) {
  const pageTitles = [
    { page: SITE_PAGE.HOME, title: 'Home', description: 'The home page.' },
    { page: SITE_PAGE.ABOUT, ...texts },
  ]

  query.mockResolvedValue({ data: { pageTitles } })
}

beforeEach(() => void jest.restoreAllMocks())

describe('getPageTexts', () => {
  test('gives the texts of the panel and keeps them for minutes', async () => {
    answer(OWN)

    const texts = await getPageTexts(SITE_PAGE.ABOUT)

    expect(texts).toEqual(OWN)
    expect(query).toHaveBeenCalledWith({ query: PageTitlesDocument })
    expect(cacheLife).toHaveBeenCalledWith('minutes')
  })

  test.each([
    [
      { title: OWN.title, description: '' },
      { title: OWN.title, description: CODE.description },
    ],
    [
      { title: '', description: OWN.description },
      { title: CODE.title, description: OWN.description },
    ],
    [{ title: '', description: '' }, CODE],
  ])(
    'takes the text of the code for the empty one of %j',
    async (own, used) => {
      answer(own)

      const texts = await getPageTexts(SITE_PAGE.ABOUT)

      expect(texts).toEqual(used)
    },
  )

  test('gives the texts of the code when the API cannot be read, and logs it', async () => {
    const failure = new TypeError('fetch failed')
    query.mockRejectedValue(failure)
    const log = jest.spyOn(console, 'error').mockImplementation(() => {})

    const texts = await getPageTexts(SITE_PAGE.ABOUT)

    expect(texts).toEqual(CODE)
    expect(log).toHaveBeenCalledWith('Failed to read page titles', failure)
    expect(cacheLife).toHaveBeenLastCalledWith('minutes')
  })
})
