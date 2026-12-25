export const ARTICLE_FIELDS = 'id title slug summary topic text publishedAt'

export const CREATE_ARTICLE = `mutation ($input: ArticleInput!) {
  createArticle(input: $input) { ${ARTICLE_FIELDS} }
}`

export const UPDATE_ARTICLE = `mutation ($id: ID!, $input: UpdateArticleInput!) {
  updateArticle(id: $id, input: $input) { ${ARTICLE_FIELDS} }
}`

export const PUBLISH_ARTICLE = `mutation ($id: ID!, $input: PublishArticleInput!) {
  publishArticle(id: $id, input: $input) { publishedAt }
}`

export const WITHDRAW_ARTICLE = `mutation ($id: ID!) {
  withdrawArticle(id: $id) { publishedAt }
}`

export const DELETE_ARTICLE = 'mutation ($id: ID!) { deleteArticle(id: $id) }'

export const ADMIN_ARTICLES = `query ($input: ArticlesInput!) {
  adminArticles(input: $input) { items { slug publishedAt } total }
}`

export const SIZES_ARTICLE = {
  title: 'How to choose a size',
  slug: 'sizes',
  summary: 'A short guide to sizes',
  topic: 'TIPS',
  text: '  # Sizes\n\n<script>alert(1)</script> [x](javascript:alert(1))\n',
}
