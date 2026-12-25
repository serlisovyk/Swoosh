import type { INestApplication } from '@nestjs/common'
import { askAs } from './account.utils'
import { findId } from './products.utils'
import { CREATE_ARTICLE } from './articles.constants'
import type { ArticleDraft } from './articles.types'

export async function createArticle(
  app: INestApplication,
  cookie: string,
  input: ArticleDraft,
): Promise<string> {
  await askAs(app, cookie, CREATE_ARTICLE, { input })

  return findId(app, 'select id from articles where slug = $1', input.slug)
}
