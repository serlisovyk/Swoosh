import { jest } from '@jest/globals'
import { screen, within } from '@testing-library/react'
import { ArticleTopic, UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer } from '../types'
import { createRefusal, createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'

export function createArticle(
  title: string,
  publishedAt: string | null = null,
  topic: ArticleTopic = ArticleTopic.TIPS,
) {
  const slug = title.toLowerCase().replaceAll(' ', '-')
  const cover = {
    __typename: 'ArticlePhoto' as const,
    sizes: [
      {
        __typename: 'PhotoSize' as const,
        url: `http://localhost:8334/${slug}-360.webp`,
      },
    ],
  }

  return {
    __typename: 'ArticlePreview' as const,
    id: slug,
    title,
    slug,
    topic,
    publishedAt,
    cover,
  }
}

export const SUEDE = createArticle('Suede care', '2026-12-01T09:00:00.000Z')

export const LACES = createArticle('Laces', null, ArticleTopic.NEWS)

export const DROP = createArticle('Next drop', '2099-01-15T09:00:00.000Z')

export const SHOP_ARTICLES = [SUEDE, LACES, DROP]

export function createArticlesAnswer(
  items = SHOP_ARTICLES,
  total = items.length,
) {
  return { data: { adminArticles: { total, items } } }
}

export function stubArticlesApi(role: UserRole | null = UserRole.ADMIN) {
  const api = stubApi()

  const articles =
    jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()

  const change =
    jest.fn<
      (name: string, variables: unknown) => ApiAnswer | Promise<ApiAnswer>
    >()

  articles.mockReturnValue(createArticlesAnswer())
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') {
      if (!role) return createRefusal('UNAUTHORIZED')

      return createUserAnswer(role)
    }

    if (operationName === 'AdminArticles') return articles(variables)

    return change(operationName, variables)
  })

  function getOperationNames() {
    return api.request.mock.calls.map(([call]) => call.operationName)
  }

  return { ...api, articles, change, getOperationNames }
}

export async function findArticleRow(title: string) {
  const cell = await screen.findByText(title)
  const row = cell.closest('tr')

  if (!row) throw new Error(`No row of ${title}`)

  return within(row)
}
