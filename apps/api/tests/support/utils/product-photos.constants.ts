export const PRODUCT_PHOTOS_JOB = 'sync-photo-sizes'

export const PRODUCT_PHOTOS =
  'photos { fileId alt state sizes { url width height } }'

export const UPDATE_PRODUCT_PHOTOS = `mutation ($id: ID!, $input: UpdateProductInput!) {
  updateProduct(id: $id, input: $input) { ${PRODUCT_PHOTOS} }
}`

export const PRODUCT_WITH_PHOTOS = `query { product(slug: "air-max") { ${PRODUCT_PHOTOS} } }`
