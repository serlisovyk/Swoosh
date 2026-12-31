import { ARTICLE_PHOTOS } from './article-photos.constants'

export const WRITTEN_ARTICLE = `title publishedAt ${ARTICLE_PHOTOS}`

export const CREATE_WHOLE_ARTICLE = `mutation ($input: ArticleInput!) {
  createArticle(input: $input) { ${WRITTEN_ARTICLE} }
}`

export const UPDATE_WHOLE_ARTICLE = `mutation ($id: ID!, $input: UpdateArticleInput!) {
  updateArticle(id: $id, input: $input) { ${WRITTEN_ARTICLE} }
}`
