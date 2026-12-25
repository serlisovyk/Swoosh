export const ARTICLE_PHOTOS_JOB = 'sync-article-photo-sizes'

const PHOTO = 'fileId alt state sizes { url width height }'

export const ARTICLE_PREVIEW_PHOTOS = `id cover { ${PHOTO} }`

export const ARTICLE_PHOTOS = `${ARTICLE_PREVIEW_PHOTOS} photos { ${PHOTO} }`

export const UPDATE_ARTICLE_PHOTOS = `mutation ($id: ID!, $input: UpdateArticleInput!) {
  updateArticle(id: $id, input: $input) { ${ARTICLE_PHOTOS} }
}`

export const ADMIN_ARTICLE_PHOTOS = `query ($id: ID!) {
  adminArticle(id: $id) { ${ARTICLE_PHOTOS} }
}`
