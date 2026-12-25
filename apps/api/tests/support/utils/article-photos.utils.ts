import type { INestApplication } from '@nestjs/common'
import { askAs } from './account.utils'
import { createArticle } from './articles.utils'
import { ADMIN_ARTICLE_PHOTOS } from './article-photos.constants'
import type {
  ArticlePhotosAnswer,
  ArticleWithPhotos,
} from './article-photos.types'

function isArticleAnswer(value: unknown): value is ArticlePhotosAnswer {
  return typeof value === 'object' && value !== null && 'data' in value
}

export function createPlainArticle(
  app: INestApplication,
  cookie: string,
  slug: string,
): Promise<string> {
  return createArticle(app, cookie, {
    title: 'Title',
    slug,
    summary: 'Summary',
    topic: 'NEWS',
    text: 'Text',
  })
}

export async function findArticlePhotos(
  app: INestApplication,
  cookie: string,
  id: string,
): Promise<ArticleWithPhotos> {
  const answer = await askAs(app, cookie, ADMIN_ARTICLE_PHOTOS, { id })

  if (!isArticleAnswer(answer)) throw new Error('No article in the answer')

  return answer.data.adminArticle
}

export function toCoverInput(fileId: string, alt = 'A shoe'): object {
  return { cover: { fileId, alt } }
}
