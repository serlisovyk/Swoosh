export const PRODUCT_FIELDS = `
  id name slug description price oldPrice discountPercent material gender country releaseYear
  isHit isNew isWithdrawn
  category { name slug }
  colors { id name hex sizes { id size stock } }
`

export const CREATE_PRODUCT = `mutation ($input: ProductInput!) {
  createProduct(input: $input) { ${PRODUCT_FIELDS} }
}`

export const PRODUCT = `query ($slug: String!) {
  product(slug: $slug) { ${PRODUCT_FIELDS} }
}`

export const UPDATE_PRODUCT = `mutation ($id: ID!, $input: UpdateProductInput!) {
  updateProduct(id: $id, input: $input) { ${PRODUCT_FIELDS} }
}`

export const CHANGE_STOCK = `mutation ($input: StockInput!) {
  changeStock(input: $input) { id size stock }
}`

export const AIR_MAX = {
  name: 'Air Max',
  slug: 'air-max',
  description: 'Light running shoes',
  price: 899_000,
  oldPrice: 1_199_000,
  material: 'Leather',
  gender: 'MEN',
  country: 'Vietnam',
  releaseYear: 2025,
  isHit: true,
  isNew: false,
  colors: [
    { name: 'White', hex: '#ffffff', sizes: [43, 42.5] },
    { name: 'Black', hex: '#000000', sizes: [42] },
  ],
}

export const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000'

export const ADMIN_PRODUCT = `query ($id: ID!) {
  adminProduct(id: $id) { ${PRODUCT_FIELDS} publishedAt photos { alt state } }
}`
