import { CombinedGraphQLErrors } from '@apollo/client'
import { describe, expect, test } from '@jest/globals'
import { ArticleDocument } from '@/shared/graphql/generated'
import { TIPS_ARTICLE } from '@/tests/constants'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()
const cacheLife = mockCacheLife()
const connection = mockConnection()

const { getArticle } = await import('./article.api')

function apiError(code: string) {
  return new CombinedGraphQLErrors({
    errors: [{ message: 'Refused', extensions: { code } }],
  })
}

describe('getArticle', () => {
  test('gives the article of the address and keeps it for minutes', async () => {
    query.mockResolvedValue({ data: { article: TIPS_ARTICLE } })

    const read = await getArticle('white-soles')

    expect(read).toEqual(TIPS_ARTICLE)
    expect(query).toHaveBeenCalledWith({
      query: ArticleDocument,
      variables: { slug: 'white-soles' },
    })
    expect(cacheLife).toHaveBeenCalledWith('minutes')
  })

  test.each(['NOT_FOUND', 'VALIDATION_FAILED'])(
    'leads to the 404 page when the API answers %s',
    async (code) => {
      query.mockRejectedValue(apiError(code))

      const read = getArticle('white-soles')

      await expect(read).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
    },
  )

  test('gives nothing when the API fails', async () => {
    query.mockRejectedValue(apiError('INTERNAL'))

    const read = await getArticle('white-soles')

    expect(read).toBeUndefined()
    expect(connection).toHaveBeenCalled()
  })
})
